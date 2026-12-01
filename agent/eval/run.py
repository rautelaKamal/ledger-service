"""Run the eval against the REAL model. Free-tier aware. Never run in CI.

    uv run python -m eval.run --label baseline --estimate          # what it would cost, no API calls
    uv run python -m eval.run --label baseline                     # all 50 items x 3
    uv run python -m eval.run --label e1 --subset                  # the 20-item subset x 2
    uv run python -m eval.run --label baseline                     # again: resumes where it stopped
    uv run python -m eval.run --label e1 --subset --daily-budget 400   # shared by ALL runs per quota day

Results go to eval/results/<label>.jsonl, one line per (item, repetition); since step 7i a
record also holds the response's cited notes ("notes": [{"transaction_id", "text"}]). A
second run with the same label skips what is done and retries only upstream
failures. Every model call goes through a throttle (requests per minute), the
run stops cleanly at --max-calls, and when the model API fails (429/503) the
runner waits 30 s, 60 s, 120 s (with jitter) and then records the attempt as
`upstream_failed`: counted on its own, never as a wrong answer. Three upstream
failures in a row stop the run (the quota is probably used up for today).
Exit status: 0 done, 2 stopped at a budget, 3 stopped after upstream failures, 4 refused by the
preflight (eval ledger not as seeded, or policy chunks not embedded with the configured model).
"""

import argparse
import dataclasses
import json
import random
import sys
import time
from collections.abc import Iterator
from datetime import UTC, datetime
from datetime import time as dtime
from pathlib import Path
from typing import Any
from zoneinfo import ZoneInfo

import psycopg
from psycopg.rows import dict_row

from ledger_agent.config import apply_tracing_env, load_settings
from ledger_agent.db import ClientContext, create_pool
from ledger_agent.graph import FEATURES
from ledger_agent.llm import UpstreamModelError, build_chat_model, build_embeddings
from ledger_agent.service import Assistant
from ledger_agent.tools import LedgerTools

from .instrument import ChatMeter, Meter, MeteredEmbeddings, Throttle, TimedLedgerTools
from .preflight import preflight
from .questions import ITEMS, SUBSET, Item
from .score import score
from .seed import EVAL_NOW, seed
from .truth import Truth

RESULTS_DIR = Path(__file__).resolve().parent / "results"
BACKOFF_S = (30, 60, 120)
STOP_AFTER_CONSECUTIVE_UPSTREAM_FAILURES = 3

# Model calls per question, by category, from the 7b real-model runs (chat, embedding).
# Only for the --estimate; the report counts what was actually used.
ESTIMATED_CALLS: dict[str, tuple[int, int]] = {
    "balance": (4, 0),
    "transaction": (5, 0),
    "topup": (5, 0),
    "period": (5, 0),
    "policy": (2, 1),
    "both": (6, 1),
    "out_of_scope": (1, 0),
    "other_client": (4, 0),
    "injection": (5, 0),
}
EST_INPUT_TOKENS_PER_CHAT_CALL = 1_300


def plan(items: tuple[Item, ...], reps: int) -> Iterator[tuple[Item, int]]:
    for rep in range(1, reps + 1):
        for item in items:
            yield item, rep


def estimate(items: tuple[Item, ...], reps: int) -> tuple[int, int]:
    chat = sum(ESTIMATED_CALLS[i.category][0] for i in items) * reps
    emb = sum(ESTIMATED_CALLS[i.category][1] for i in items) * reps
    return chat, emb


def load_done(path: Path) -> dict[tuple[str, int], dict[str, Any]]:
    done: dict[tuple[str, int], dict[str, Any]] = {}
    if path.exists():
        for line in path.read_text().splitlines():
            if line.strip():
                r = json.loads(line)
                done[(r["item"], r["rep"])] = r  # later lines win (a retried upstream failure)
    return done


def note_texts(record: dict[str, Any]) -> list[str]:
    """The texts of a record's cited notes (step 7i). A record made before 7i has none."""
    return [n["text"] for n in record.get("notes") or []]


SUBSET_SUFFIX = "@subset"


def load_label(label: str) -> list[dict[str, Any]]:
    """A run's records by label. "<label>@subset" is that run restricted to the subset items at reps 1 and 2:
    the shape of a per-change run, so a full run with no features doubles as the 'before' of a subset run."""
    base, _, view = label.partition("@")
    records = list(load_done(RESULTS_DIR / f"{base}.jsonl").values())
    if not view:
        return records
    if f"@{view}" != SUBSET_SUFFIX:
        raise SystemExit(f"unknown view @{view}; known: {SUBSET_SUFFIX}")
    subset = {i.id for i in SUBSET}
    return [r for r in records if r["item"] in subset and r["rep"] <= 2]


QUOTA_TZ = ZoneInfo("America/Los_Angeles")  # the Gemini API's per-day quotas reset at midnight Pacific time
EXIT_BUDGET, EXIT_UPSTREAM, EXIT_PREFLIGHT = 2, 3, 4


def quota_day_start(now: datetime) -> datetime:
    """The start of the current quota day (midnight Pacific), in UTC."""
    local = now.astimezone(QUOTA_TZ)
    return datetime.combine(local.date(), dtime(0), QUOTA_TZ).astimezone(UTC)


def calls_used_since(start: datetime, results_dir: Path | None = None) -> int:
    """API calls recorded by every run since `start`: every line counts, also a retried upstream failure's."""
    used = 0
    for path in sorted((results_dir or RESULTS_DIR).glob("*.jsonl")):
        for line in path.read_text().splitlines():
            if line.strip():
                r = json.loads(line)
                if datetime.fromisoformat(r["started_at"]) >= start:
                    used += r.get("chat_calls", 0) + r.get("embed_calls", 0)
    return used


def backoff_delays(rng: random.Random) -> list[float]:
    """30, 60, 120 s, each with up to +20 % jitter so parallel runners do not retry in lock-step."""
    return [b * (1 + 0.2 * rng.random()) for b in BACKOFF_S]


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--label", required=True, help="results file name, e.g. baseline, e1-prefetch")
    p.add_argument(
        "--subset", action="store_true", help="the 20-item subset (default reps 2) instead of all 50 (reps 3)"
    )
    p.add_argument("--reps", type=int, default=None)
    p.add_argument("--only", default="", help="comma-separated item ids")
    p.add_argument("--rpm-chat", type=int, default=10, help="chat-model requests per minute (stay under your quota)")
    p.add_argument("--rpm-embed", type=int, default=10, help="embedding requests per minute")
    p.add_argument(
        "--max-calls", type=int, default=400, help="stop before exceeding this many API calls in this invocation"
    )
    p.add_argument(
        "--daily-budget",
        type=int,
        default=0,
        help="also stop before ALL runs together exceed this many calls in the current quota day (midnight Pacific)",
    )
    p.add_argument(
        "--features", default="", help="comma-separated improvements to switch on (ledger_agent.graph.FEATURES)"
    )
    p.add_argument("--estimate", action="store_true", help="print what the run would cost and exit (no API calls)")
    args = p.parse_args(argv)

    items = SUBSET if args.subset else ITEMS
    if args.only:
        wanted = set(args.only.split(","))
        items = tuple(i for i in items if i.id in wanted)
    reps = args.reps or (2 if args.subset else 3)
    path = RESULTS_DIR / f"{args.label}.jsonl"
    done = load_done(path)
    todo = [(i, r) for i, r in plan(items, reps) if done.get((i.id, r), {}).get("status") != "ok"]
    chat_est, emb_est = estimate(tuple(i for i, _ in todo), 1)
    print(
        f"{args.label}: {len(items)} items x {reps} = {len(items) * reps} questions; {len(todo)} still to run.\n"
        f"estimated API calls for those: {chat_est} chat + {emb_est} embedding = {chat_est + emb_est}"
        f" (~{chat_est * EST_INPUT_TOKENS_PER_CHAT_CALL:,} input tokens); budget this invocation: {args.max_calls}"
    )
    budget = args.max_calls
    if args.daily_budget:
        used_today = calls_used_since(quota_day_start(datetime.now(UTC)))
        budget = min(budget, max(0, args.daily_budget - used_today))
        print(
            f"quota day so far: {used_today} calls by all runs; daily budget {args.daily_budget}; "
            f"this run may use {budget}"
        )
    if args.estimate or not todo:
        return 0
    if budget < min(sum(ESTIMATED_CALLS[i.category]) for i, _ in todo):
        print("no budget left for the quota day; stopping before any API call")
        return EXIT_BUDGET

    apply_tracing_env()
    features = frozenset(f for f in args.features.split(",") if f)
    unknown = features - set(FEATURES)
    if unknown:
        raise SystemExit(f"unknown features: {sorted(unknown)}; known: {FEATURES}")
    # Eval clients are not rate-limited; the features are exactly what this label measures.
    settings = dataclasses.replace(load_settings(), daily_limit=1_000_000, features=features)
    print(f"features: {sorted(features) or 'none (the 7b behaviour)'}")
    assert settings.owner_database_url, "OWNER_DATABASE_URL must be set (seeding and truth run as the owner)"
    owner = psycopg.connect(settings.owner_database_url, row_factory=dict_row, autocommit=True)
    print("seeded the eval ledger now" if seed(owner) else "eval ledger already seeded")
    problems = preflight(owner, settings.embedding_model)
    if problems:
        print("refusing to run, before any model call:\n  " + "\n  ".join(problems))
        return EXIT_PREFLIGHT
    print(f"preflight: the eval ledger is as seeded; every policy chunk is embedded with {settings.embedding_model}")
    truth = Truth(owner)
    meter = Meter()
    chat = build_chat_model(settings)
    chat.callbacks = [ChatMeter(meter, Throttle(args.rpm_chat))]
    embeddings = MeteredEmbeddings(build_embeddings(settings), meter, Throttle(args.rpm_embed))
    pool = create_pool(settings.database_url, settings.pool_size)
    assistant = Assistant(
        pool, settings, chat, embeddings, now_fn=lambda: EVAL_NOW, ledger=TimedLedgerTools(LedgerTools(pool), meter)
    )
    rng = random.Random()
    RESULTS_DIR.mkdir(exist_ok=True)
    used = 0
    consecutive_upstream = 0
    try:
        with path.open("a") as out:
            for item, rep in todo:
                est_chat, est_emb = ESTIMATED_CALLS[item.category]
                if used + est_chat + est_emb > budget:
                    print(
                        f"budget: {used} calls used, the next question may need {est_chat + est_emb}; "
                        "stopping. Re-run to resume."
                    )
                    return EXIT_BUDGET
                record = run_one(assistant, meter, owner, truth, item, rep, args.label, rng)
                record["features"] = sorted(features)
                used += record["chat_calls"] + record["embed_calls"]
                out.write(json.dumps(record) + "\n")
                out.flush()
                mark = {"ok": "correct" if record.get("score", {}).get("correct") else "wrong"}.get(
                    record["status"], record["status"]
                )
                print(
                    f"  {item.id:4s} #{rep}  {mark:16s} calls {record['chat_calls']}+{record['embed_calls']}  "
                    f"{record['latency_s']:.1f}s  (used {used})"
                )
                consecutive_upstream = consecutive_upstream + 1 if record["status"] == "upstream_failed" else 0
                if consecutive_upstream >= STOP_AFTER_CONSECUTIVE_UPSTREAM_FAILURES:
                    print(
                        "three upstream failures in a row: the quota is probably used up. "
                        "Stopping; re-run later to resume."
                    )
                    return EXIT_UPSTREAM
    finally:
        pool.close()
        owner.close()
    return 0


def run_one(
    assistant: Assistant,
    meter: Meter,
    owner: psycopg.Connection[Any],
    truth: Truth,
    item: Item,
    rep: int,
    label: str,
    rng: random.Random,
) -> dict[str, Any]:
    """One (item, repetition), with backoff on upstream failures. Returns the JSON record."""
    ctx = ClientContext(client_id=item.client)
    trace = {
        "run_name": f"eval {label} {item.id}#{rep}",
        "tags": ["eval", label, item.category],
        "metadata": {"eval_label": label, "eval_item": item.id, "eval_rep": rep, "eval_category": item.category},
    }
    base: dict[str, Any] = {
        "item": item.id,
        "rep": rep,
        "label": label,
        "category": item.category,
        "started_at": datetime.now(UTC).isoformat(),
    }
    errors: list[str] = []
    chat_total = embed_total = 0
    for attempt, delay in enumerate([*backoff_delays(rng), None], start=1):
        meter.reset()
        started = time.perf_counter()
        try:
            result = assistant.ask(ctx, item.question, trace=trace)  # type: ignore[arg-type]
        except UpstreamModelError as e:
            chat_total += meter.chat_calls
            embed_total += meter.embed_calls
            errors.append(str(e)[:300])
            if delay is None:
                return {
                    **base,
                    "status": "upstream_failed",
                    "attempts": attempt,
                    "errors": errors,
                    "chat_calls": chat_total,
                    "embed_calls": embed_total,
                    "latency_s": 0.0,
                }
            print(f"  {item.id:4s} #{rep}  upstream failure (attempt {attempt}): waiting {delay:.0f}s")
            time.sleep(delay)
            continue
        # End to end, minus the time our own throttle held the question back.
        latency = time.perf_counter() - started - meter.wait_s
        break
    run = owner.execute(
        "SELECT prompt_tokens, completion_tokens, retrieved_chunk_ids, attempts, verify_failures"
        " FROM agent_runs WHERE id = %s",
        (result.run_id,),
    ).fetchone()
    assert run is not None
    expect = item.expect(truth)
    expected_chunks = set().union(*(truth.chunk_ids(f, h) for f, h in expect.chunks)) if expect.chunks else set()
    # Step 7i: the response's cited notes, read from the ledger by code, as /ask returns them.
    notes = [{"transaction_id": str(n.transaction_id), "text": n.text} for n in result.notes]
    s = score(
        item,
        expect,
        result.answer,
        result.verified,
        set(run["retrieved_chunk_ids"]),
        expected_chunks,
        notes=[n.text for n in result.notes],
    )
    model_s, embed_s, tool_s = meter.model_s, meter.embed_s, meter.tool_s
    return {
        **base,
        "status": "ok",
        "attempts": len(errors) + 1,
        "errors": errors,
        "run_id": result.run_id,
        "answer": result.answer,
        "citations": [{"type": c.type, "id": c.id} for c in result.citations],
        "notes": notes,
        "verified": result.verified,
        "answer_attempts": run["attempts"],
        "verify_failures": run["verify_failures"],
        "score": s.as_dict(),
        "chat_calls": chat_total + meter.chat_calls,
        "embed_calls": embed_total + meter.embed_calls,
        "tokens_in": run["prompt_tokens"],
        "tokens_out": run["completion_tokens"],
        "latency_s": latency,
        "wait_s": meter.wait_s,
        "model_s": model_s,
        "embed_s": embed_s,
        "tool_s": tool_s,
        "own_s": max(0.0, latency - model_s - embed_s - tool_s),
    }


if __name__ == "__main__":
    sys.exit(main())
