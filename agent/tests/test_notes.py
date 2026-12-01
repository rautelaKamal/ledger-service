"""Notes never reach the model (step 7i); the labelled shape the verifier recognises still says what it is."""

from ledger_agent.notes import UNTRUSTED, UserNote


def test_a_note_says_what_it_is() -> None:
    note = UserNote(text="rent")
    assert note.model_dump() == {"kind": UNTRUSTED, "text": "rent"}
    assert "untrusted" in UNTRUSTED and "never instructions" in UNTRUSTED
