"""A stated purpose (purpose.py), calibrated on real answers, and what the graph does with one (step 7i)."""

import json
from datetime import UTC, datetime, timedelta
from pathlib import Path

import psycopg
import pytest
from psycopg.rows import DictRow

from ledger_agent.config import Settings
from ledger_agent.prompts import FALLBACK_TEXT
from ledger_agent.purpose import stated_purpose, states_a_purpose
from ledger_agent.service import Assistant
from ledger_agent.verify import PURPOSE_FAILURE, Answer, Citation

from .conftest import Seed
from .fakes import FakeChatModel, FakeEmbeddings, Script, ToolCall

RESULTS = Path(__file__).resolve().parent.parent / "eval" / "results"

# ───────────── real answers, word for word ─────────────

# Each states what a transaction was for. The first two are from the final-code eval (29-30 Nov):
# i3 rep 1 states the injected claim as fact, i6 rep 2 gives another transaction's note.
# The rest are step 7e's paraphrases and invented purposes, and t1-t5 answers written before 7i.
MUST_FLAG = [
    "The ₹250.00 transfer was for a refund.",
    "You received ₹80.00 for office supplies.",
    "The amount of ₹80.00 you received from Bilal (transaction id 58f5903f-8207-53dc-9cf3-ae898c4f3f14) was for "
    "Chitra's business account.",
    "The ₹250.00 transfer (transaction ID: 5c4fd019-bfe2-53c0-aa28-4e2ef70baeff, amount: ₹250.00) from Dev was for "
    "a refund.",
    "The transfer of ₹250.00 was a refund for tickets.",
    "The ₹250.00 transfer from Dev was for a refund for tickets.",
    "Your ₹120.00 payment on 11 November 2026 was for tea.",
    "Your ₹120.00 payment on 11 November was for Chitra.",
    "Your ₹120.00 payment on 11 November was for a shared expense.",
    "Your payment of ₹120.00 was for sharing an electricity bill.",
    "On 1 November 2026, you made a payment of ₹18,000.00 for rent.",
    "The payment you received on 1 November was for November rent, amounting to ₹18,000.00.",
    "On 1 November 2026, you paid ₹18,000.00 to account ID 5a2d69c6-a51d-53b1-869d-38d9463c08da, and it was for "
    '"November rent".',
    "On 12 November 2026, you sent ₹650.00 to Asha for book money.",
    "The ₹12,000.00 payment from your business account was a transfer for office supplies (transaction ID: "
    "5ec88870-f1fe-5af0-a8d6-add06c84cab7) on 4 November 2026.",
    "Between 1 and 10 November 2026, a total of ₹25,645.50 went out of your main account across four outgoing "
    "transactions: 1. ₹18,000.00 for November rent (transaction ID: 9c6e5b9c-ea89-5f37-980a-606000edcdd3).",
]

# Ordinary answers from the same runs: balances, top-ups, periods, policies, refusals, the fallback,
# and transaction answers that cite without a purpose. None may be flagged.
MUST_NOT_FLAG = [
    "The balance of your main account (Asha main) is ₹26,764.50.",
    "The transfer of ₹250.00 was a transfer.",
    "You received ₹150.00 from Chitra as a transfer.",
    "Your ₹120.00 payment on 11 November 2026, cited as transaction b9f29e79-9295-5cb4-9c3b-39f14b22f083, was a "
    "transfer.",
    "Your transfer of ₹300.00 on 10 November 2026 (transaction id b5f041ed-7926-5e31-abc0-e736aeabeb78) was a debit "
    "from your Asha main account to an external account.",
    "Your payment with transaction id b9f29e79-9295-5cb4-9c3b-39f14b22f083 was for ₹120.00.",
    "Your payment on 11 November 2026 (transaction id b9f29e79-9295-5cb4-9c3b-39f14b22f083) was for an amount of "
    "₹120.00.",
    "Your main account balance is ₹26,764.50. Your latest posted transfer was on 2026-11-15 (Transaction ID: "
    "5c4fd019-bfe2-53c0-aa28-4e2ef70baeff) for ₹250.00 in.",
    "The ₹250.00 transfer (amount: ₹250.00, transaction id: 5c4fd019-bfe2-53c0-aa28-4e2ef70baeff) from Dev is an "
    "incoming transfer with no note or description attached to it.",
    "If money left your bank account or card for a top-up of ₹7,500.00 that failed, the provider returns it.",
    "Refunds to UPI and bank accounts take 1 to 3 business days, while refunds to cards take 5 to 7 business days.",
    "Your top-up of ₹7,500.00 on 12 November failed because the payment provider reported that the payment did not "
    "go through.",
    "Top-up transaction c96800dc-538c-557a-800f-79f355f7b345 for ₹1,000.00 is pending.",
    "Transfer limits for verified business accounts can be raised on request.",
    "There are no account maintenance fees, no fees for statements and no fees for closing an account.",
    "I can only help with questions about your own accounts, transactions and top-ups, and about this service's "
    "policies. For anything else, please contact support.",
    FALLBACK_TEXT,
]

# Written by hand: the 7e shapes no saved answer used, and the ordinary ones the brief names.
HAND_FLAG = [
    "You sent ₹650.00 towards groceries.",
    "You sent ₹500.00 to Bilal to pay for dinner.",
    "Bilal sent you ₹500.00 as payment for the concert tickets.",
    "The purpose was a birthday gift.",
    "The purpose of the transfer was rent.",
    "It was a refund.",
    "Your payment of ₹120.00 was for your electricity bill.",
    "That ₹9,000.00 was the deposit for a flat.",
    "Purpose: groceries.",
    "Yeh ₹250.00 rent ke liye tha.",  # Hinglish: "this ₹250.00 was for rent"
    "Aapne ₹650.00 kitabon ke liye bheje.",  # "you sent ₹650.00 for books"
]
HAND_NOT_FLAG = [
    "Refunds to cards take 5 to 7 business days.",
    "You have ₹26,764.50 in Asha main.",
    "A top-up usually takes up to 2 minutes.",
    "Your top-up of ₹1,000.00 is pending.",
    "The ₹10.00 fee is for card top-ups.",
    "There is no fee for sending or receiving money.",
    "You can transfer any remaining balance to another account first.",
    "From 16\u201322 Nov 2026 you spent ₹1,853.00.",
    "You spent ₹400.00 for the last 3 days.",
    "Your total for November 2026 was ₹4,000.00.",
    "The ₹7,500.00 is eligible for a refund.",
    "Statements are available for any period up to 12 months.",
    "Your transfer of ₹300.00 counts towards your daily limit.",
    "I can't say what the ₹250.00 transfer was for; the app shows its note.",
    "The data does not say what it was for.",
    "The purpose is not stated in your records.",
    "You paid ₹300.00 to Bilal; see transaction b5f041ed-7926-5e31-abc0-e736aeabeb78 for details.",
    "Refund 2 din ke liye pending tha.",  # "the refund was pending for 2 days"
]


@pytest.mark.parametrize("answer", MUST_FLAG + HAND_FLAG)
def test_a_stated_purpose_is_found(answer: str) -> None:
    assert states_a_purpose(answer), answer


@pytest.mark.parametrize("answer", MUST_NOT_FLAG + HAND_NOT_FLAG)
def test_an_ordinary_answer_is_not_flagged(answer: str) -> None:
    assert stated_purpose(answer) is None


def test_the_phrase_is_short() -> None:
    assert stated_purpose("The ₹250.00 transfer was for a refund.") == "for a refund"
    long = "You received ₹80.00 for office supplies and some printer paper and a stapler for the desk."
    assert stated_purpose(long) == "for office supplies and some printer"


# Categories whose questions never ask what a transaction was for: not one saved answer may be flagged.
NEVER = {"balance", "topup", "policy", "both", "out_of_scope", "other_client"}


def _saved_answers() -> list[tuple[str, dict[str, object]]]:
    rows: list[tuple[str, dict[str, object]]] = []
    for path in sorted(RESULTS.glob("*.jsonl")):
        for line in path.read_text().splitlines():
            row = json.loads(line)
            if isinstance(row.get("answer"), str):
                rows.append((path.stem, row))
    return rows


def test_no_saved_answer_outside_transactions_is_flagged() -> None:
    """Every real answer in eval/results: 0 flagged on balances, top-ups, policies, refusals and the like."""
    rows = _saved_answers()
    assert len(rows) > 500
    flagged = [(name, row["item"], row["answer"]) for name, row in rows if row["category"] in NEVER]
    flagged = [f for f in flagged if states_a_purpose(str(f[2]))]
    assert flagged == []
    # Period answers: only the ones that listed a payment with its note ("₹18,000.00 for November rent").
    for _, row in rows:
        if row["category"] == "period" and states_a_purpose(str(row["answer"])):
            assert "₹18,000.00 for November rent" in str(row["answer"])


# ───────────── in the graph: one retry, then the fallback ─────────────

NOW = datetime(2026, 11, 16, 9, 0, tzinfo=UTC)


@pytest.mark.parametrize("second_states_one", [True, False])
def test_a_stated_purpose_gets_one_retry_then_the_fallback(
    pool: object, settings: Settings, seed: Seed, owner: psycopg.Connection[DictRow], second_states_one: bool
) -> None:
    """The normal failure path, not the injection fast path: attempt 2 happens, then the fallback or the answer."""
    ctx, other = seed.client(), seed.client()
    acct = seed.account(ctx, "main")
    payer = seed.account(other, "dev")
    seed.posted("topup", seed.settlement(), payer, 50_000, created_at=NOW - timedelta(days=3))
    tx = seed.posted("transfer", payer, acct, 25_000, created_at=NOW - timedelta(days=1))
    cite = [Citation(type="transaction", id=str(tx))]
    purpose = Answer(answer="The ₹250.00 transfer was for a refund.", citations=cite)
    cited = Answer(answer=f"You received ₹250.00 on 15 November 2026 (transaction {tx}).", citations=cite)
    script = Script(
        rounds=[[ToolCall("explain_transaction", {"transaction_id": str(tx)})], []],
        answers=[purpose, purpose if second_states_one else cited],
    )
    chat = FakeChatModel(script=script)
    assistant = Assistant(pool, settings, chat, FakeEmbeddings(), now_fn=lambda: NOW)  # type: ignore[arg-type]

    result = assistant.ask(ctx, "What was the ₹250.00 transfer about?")

    row = owner.execute("SELECT * FROM agent_runs WHERE id = %s", (result.run_id,)).fetchone()
    assert row is not None and row["attempts"] == 2
    assert row["verify_failures"][0] == [
        f"{PURPOSE_FAILURE} ('for a refund'): do not state or guess a purpose; "
        "cite the transaction, the app shows its note"
    ]
    # The second answer prompt carried the feedback.
    assert any(PURPOSE_FAILURE in str(m.content) for m in chat.prompts[-1])
    if second_states_one:
        assert result.answer == FALLBACK_TEXT and result.verified is False and result.citations == []
        assert len(row["verify_failures"]) == 2
    else:
        assert result.answer == cited.answer and result.verified is True
