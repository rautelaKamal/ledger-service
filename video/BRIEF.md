# ledger-service demo video: brief (draft, for approval)

- **Format:** 16:9, 1920×1080, 30 fps, Remotion. **2250 frames = 75.0 s.**
- **Audience:** engineers and hiring managers. No voiceover; on-screen text carries it.
- **Line:** "A payments ledger that stays correct under failure, with an AI assistant whose every number is checked against the ledger."
- **Rule:** every screen is a real screenshot from `docs/images/`; every number is copied character for character from the doc named next to it.

## Five openings (Launchscene references)

| | Opening | Reference scene | What we'd show |
|---|---|---|---|
| **A** | **"The making of…" credits** | PromptQL, `sc_a662bfcfcfa948efb088fdb65b217377` (hook, 0–9066 ms, UI zoom + split screen + push in) | Left: the real *Try to break it* screen, pushing in on "₹20,000.00 before, ₹20,000.00 after: not a paisa created or lost". Right: film credits listing the failures it survived. |
| B | Question card | BridgeOpsOne, `sc_98a4cdb17c5b45c09a190a87ea8af44a` (hook, 4 s, kinetic type) | "What happens to the money when the worker dies mid-payment?" on dark, then cut to the outbox table. |
| C | One-word smash cuts | Trident, `sc_b8b2bcbb95bb42fe8f5c2940f9b3be83` (hook, 0.8 s word card) | "Race." "Retry." "Crash." "Forgery." 0.8 s each, then the real "0 problems" stamp. |
| D | Push into the proof | Thesys OpenDashboards, `sc_e138ee923a7e4f998dde721f6a44376b` (hook, 2.8 s, UI zoom) | Push into the assistant's "Verified ✓" stamp while its two citations slide in. |
| E | Terminal | Bun, `sc_e54831a531fe496c876bba2896e9bd33` (hook, 2.7 s, terminal kinetic type) | `npm run demo:race` output. **Needs a real run** of the script against Postgres to capture output; nothing in `docs/` has it verbatim. |

**Pick: A.** It opens on the main claim (correct under failure) with a real screen and a real result, and the credits list four real failure demos from the README without needing a voice. B and C are text-only; D leads with the assistant, which is the weaker half (see eval below); E needs output we don't have yet.

Reference timing comes from Launchscene's scene record (scene_detect, `ai_annotated`, `checked: none`): treat it as a rhythm guide, not a measured curve.

## Frame-numbered shot list

| # | Frames | Time | Screen (real file) | On-screen text (source) | Motion |
|---|---|---|---|---|---|
| 1 | 0–271 | 0.00–9.07 s | `web/6-system-desktop-dark.png`, *Try to break it* block, left 60 % | Right-hand credits: LEDGER-SERVICE PRESENTS / The making of ₹20,000.00 staying ₹20,000.00 / STARRING 200 concurrent transfers / FEATURING one transfer sent 5 times with one key · a worker killed mid-flight · a forged webhook (README scripts table) | Cut in at 0. Push-in 1.00→1.35 over 30–240. A credit line enters every 24 f from 30. f200: highlight lands on "not a paisa created or lost". Cut at 272. |
| 2 | 272–493 | 9.07–16.47 s | none (title card) | **ledger-service** / A payments ledger that stays correct under failure (+ assistant line, see question 1) | Kinetic type: words in over 272–330, readable hold 330–480, cut. |
| 3 | 494–853 | 16.47–28.47 s | `web/2-overview-desktop-dark.png` (balance, chart, passbook) | "Money is always stored as integer paise (BIGINT)" · "every transaction balances at COMMIT" · "user balances never go negative" (README) | Slow pan down 494–853; one caption per 120 f. |
| 4 | 854–1213 | 28.47–40.47 s | `web/6-system-desktop-dark.png`, Outbox table → number card | **Top-ups confirmed in time: 8 of 119 → 121 of 121** (STEP-06A table, round 2, before vs after) · **Failed transfers, replay mismatches, dead rows: 0, 0, 0** (same table, every setup) | Zoom to Outbox table 854–980; number card 980–1213, "8 of 119" holds 60 f, then "121 of 121" counts in. |
| 5 | 1214–1423 | 40.47–47.47 s | `web/6-system-desktop-dark.png`, Reconciliation block | "0 problems" stamp + the five checks, as on screen | Push into stamp 1214–1300, checks tick 1300–1423. |
| 6 | 1424–1843 | 47.47–61.43 s | `web/5-assistant-desktop-dark.png` → eval card | Answer, [1][2] citations, "Verified ✓", "How it answered". Footnote: "Demo mode shown: a script answers from live ledger data; the same citations and checks apply" (from the screen). Eval card (EVAL-FINAL-CODE.md): **0 leaks** · **89 / 100** correct, after reading by hand · **1** injection hit, by hand (i3 rep 1) | Screen 1424–1660 with push into stamp; eval card 1660–1843. |
| 7 | 1844–2068 | 61.47–68.93 s | `step-06a1-dashboard-after.png` (Grafana, during an "after" run) | k6 during the Kubernetes autoscaling demo: **24,654 requests, 0 failed** (STEP-06B) | Ken Burns 1.00→1.08. |
| 8 | 2069–2249 | 68.97–75.00 s | none | github.com/rautelaKamal/ledger-service · TypeScript · Postgres 17 · Python agent · Kubernetes (kind) | Fade in 2069–2100, hold to 2249. |

## Checks before rendering
1. Frame sum = 2250, no gaps or overlaps.
2. Every text item on screen ≥ its reading time (0.3 s per word + 0.5 s), checked by script and with Launchscene `readability_check`.
3. Every number string grep-matched against its source doc; the build fails if one doesn't match.
4. Stills of the busiest frames (1 @ f200, 4 @ f1100, 6 @ f1750) looked at full size.
