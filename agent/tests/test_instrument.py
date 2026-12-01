"""The eval's TimedLedgerTools times every ledger tool the agent can call, and changes nothing else.

It wraps the real tools without their database pool, so a method it does not override would run
LedgerTools' own code on an object with no pool: the eval would see an error where the shipped
agent sees data. The spending tool (step 7g) was missed this way, so no eval could measure it.
"""

import inspect
from datetime import UTC, date, datetime
from typing import Any

from eval.instrument import Meter, TimedLedgerTools
from ledger_agent.tools import LedgerTools


def _public_methods(cls: type) -> set[str]:
    return {name for name, _ in inspect.getmembers(cls, inspect.isfunction) if not name.startswith("_")}


def test_every_ledger_tool_is_overridden_by_the_timed_wrapper() -> None:
    missing = sorted(n for n in _public_methods(LedgerTools) if n not in vars(TimedLedgerTools))
    assert missing == [], f"TimedLedgerTools does not time: {missing}"


def test_the_timed_spending_tool_passes_every_argument_through() -> None:
    received: list[tuple[Any, ...]] = []

    class Inner:
        def spending(self, *args: Any) -> str:
            received.append(args)
            return "the report"

    meter = Meter()
    timed = TimedLedgerTools(Inner(), meter)  # type: ignore[arg-type]
    args = (
        "ctx",
        "last_week",
        date(2026, 11, 16),
        date(2026, 11, 22),
        "16\u201322 Nov 2026",
        datetime(2026, 11, 15, 18, 30, tzinfo=UTC),
        datetime(2026, 11, 22, 18, 30, tzinfo=UTC),
    )
    result: object = timed.spending(*args)  # type: ignore[arg-type]
    assert result == "the report"
    assert received == [args]
    assert meter.tool_s >= 0.0


def test_every_timed_tool_takes_the_same_parameters_as_the_tool_it_wraps() -> None:
    # Step 7i removed include_notes from the tools; a wrapper still passing it would fail at its first call.
    for name in sorted(_public_methods(LedgerTools)):
        wrapped = list(inspect.signature(getattr(LedgerTools, name)).parameters)
        timed = list(inspect.signature(getattr(TimedLedgerTools, name)).parameters)
        assert timed == wrapped, f"{name}: {timed} != {wrapped}"
