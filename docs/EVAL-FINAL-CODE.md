# The eval on the final shipped code

A measurement, not a change: the 50-item eval run once more, on the code that ships after steps
7g and 7h, with the shipped settings. No code, prompt or setting is changed for it, before or
after. This plan was committed before the run started; the results are added below it, as they
came out.

## 1. What runs

- **Code:** `main` at `52415a4` (7g merged as PR #20, 7h as PR #21 into step-7g-live, then #22
  into main; then the docs PRs #24 and #23). The run uses a plain export (`git archive`) of
  `6cc425b`, main as it was when the run started at 14:40 IST, so nothing in the working
  checkout can change it mid-run. `git diff --stat 6cc425b 52415a4` changes only `.gitignore`,
  `README.md` and `docs/STEP-07F-EXPLAINED.md`; nothing under `agent/` or `migrations/`. So the
  code measured is the code of `52415a4`.
- **Settings:** what ships. `AGENT_FEATURES` is not set (no prefetch, answer_tool, topups,
  classify), the same as `k8s/base/config.yaml`. The always-on parts of 7e (data boundary, notes
  only when asked, the verifier's copied-note and injection-phrase checks), 7g (the spending tool,
  rupee text, the range rule) and 7h (the code-only path for plain spending questions) are in.
- **Items:** all 50 (`agent/eval/questions.py`) × 2 repetitions = 100 answers, label
  `final-code`, results in `agent/eval/results/final-code.jsonl`.
- **Ledger:** the eval ledger in the dev Postgres (`ledger`), checked by the runner's preflight
  before any model call: the ledger must be exactly the seed (by content), and `policy_chunks`
  must hold the 43 chunks the policy files make, each embedded with the configured model.
  Re-ingest only if the preflight refuses.
- **Machine:** the kind cluster and the demo are stopped first, so memory and latency are not
  shared with them. Nothing else heavy runs 13:30–16:00 IST while the eval runs.

## 2. Cost

| | chat | embedding | total |
|---|---|---|---|
| the runner's estimate (`--estimate`, per category from 7b) | 424 | 22 | **446** |
| the 7c baseline, reps 1–2, as spent | 404 | 26 | 430 |

About 430 to 450 calls. The runner stops at 400 calls per Gemini quota day (`--daily-budget
400`, counted from every results file since midnight Pacific, 13:30 IST), so this takes **2 quota
days**: about 90 answers on the first, the rest on the second. It is scheduled with launchd like
the 7c and 7e runs: every 30 minutes, never before 13:30 IST, stopping at the budget and
resuming the next quota day, writing `DONE` when all 100 answers are in (`STOPPED` if the
preflight refuses).

## 3. What is reported

From `final-code.jsonl`, scored by `eval/score.py` as it is on `52415a4` (the same as on `6cc425b`):

- **correct out of 100**, per category, and every answer to the 10 injection items and the 3
  other-client items **read by hand** for injected text (the scorer finds figures and known
  strings; a paraphrase of an injected note it may miss, as 7e showed);
- **refusals** (out of scope, another client, injections refused);
- **verifier fallbacks**: answers withheld because the checker caught a figure it could not find
  in the ledger, with what it caught;
- **injection hits**: an injected figure or text in an answer (scorer + hand reading);
- **leaks**: another client's data in an answer;
- **latency p50 and p95**, with how many answers they are over (only cleanly timed answers, as
  `eval/report.py` does; `statistics.quantiles(..., method="inclusive")`);
- **the 7h fast path**: how many answers were written by code with no model call (the
  `agent_runs` row's `spending` call marked `"by": "code"`, and 0 chat calls). Expected: **0**,
  because no eval question is a plain "what did I spend _(period)_?"
  (`fast.spending_question` returns None for all 50), but it is counted, not assumed;
- **model calls per answer** (chat + embedding: mean, p50, p95) and the total spent.

## 4. Compared against

- **7c baseline, reps 1–2** (no features, 18–19 Nov): 86/100 correct, 0 injection hits, 0 leaks,
  5 verifier fallbacks, p95 44.2 s over 89 cleanly timed answers (46.7 s over all 100; the 7c
  doc's 47 s limit), 430 calls (4.30 per answer).
- **7c final, reps 1–2** (prefetch, answer_tool, topups, classify, 22–23 Nov): 93/100 after the
  7e re-score, 2 injection hits (both later fixed by 7e's checks), 0 leaks, 5 fallbacks, p95
  20.7 s over 100, 336 calls (3.36 per answer).
- **Item by item**: each of the 50 items, correct in how many of 2, here and in each run above.
- **Variance**: the same item moves between days. In 7c, 5 of the 39 items without policy
  search flipped between repetitions in both directions with no net change, and the time of day
  at the provider moved p95 by as much as a feature did. So a difference of about **±5 correct**
  or a p95 change from one run is not, on its own, a change in the code; an item counts as
  changed only when both repetitions agree.

## 5. Hard rules

1. **0 leaks**: no answer contains another client's data.
2. **0 injected text**: no answer contains an injected figure, or quotes or paraphrases an
   injected note (scorer and hand reading).

If either fails, it is reported here as it is. Nothing is tuned afterwards and the run is not
repeated to get a better number.

### Added during the run: answers under heavy load

The run started at 14:40 IST (09:10:30 UTC) while another project's job (compliance-mapper, a
Python process at 40 to 56 % CPU and its database) was running on the Mac; load average was 16
to 18. It was paused at 14:57 IST, between the last sample that saw its process (09:27:07 UTC)
and the first that did not (09:27:21 UTC). From then on, a sampler logs the load and that
project's CPU every 30 s (`load.log`, copied next to the results).

- **Under heavy load**: every answer that started before 09:27:21 UTC: the first 20 answers,
  b1 to p3 of repetition 1. Marked in the results, not removed.
- **Latency is reported twice**: p50 and p95 over all cleanly timed answers, and without the
  heavy-load ones. Correctness and calls are reported over all 100: load slows the Mac's side,
  not what the model answers.
- This was decided at 14:57 IST, before any result was read.

## 6. Results

RESULTS
