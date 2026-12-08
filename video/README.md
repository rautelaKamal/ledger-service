# ledger-service demo film

A 75 s, 1920×1080, 30 fps, silent film built with Remotion. The approved shot list is in [BRIEF.md](BRIEF.md).

```bash
cd video
npm install
npm run check      # extract the eval numbers, then the timing check (see below)
npm run render     # runs the check first; writes out/ledger-demo.mp4
npm run studio     # preview in the browser
```

Set `REMOTION_CHROME=/usr/bin/google-chrome` (or any Chrome) to use an installed browser instead of Remotion's download.

- **Timing check** (`scripts/check.ts`): the scenes tile 0–2250 frames with no gap or overlap; every on-screen text is readable for at least 0.3 s per word + 0.5 s; every text with a `source` appears character for character in that file (only `**` is ignored). It also writes `out/readability-items.json` for Launchscene's readability check.
- **Eval card** (`scripts/extract-eval.ts`): reads the Summary table and hard rules of `docs/EVAL-FINAL-CODE.md` by row label and the "final code" column, and writes `src/generated/eval.json`. After the doc changes (step 7i), re-render; no scene edits needed.
- **Live assistant shot**: put a live-mode screenshot at `public/screens/assistant-live.png` and set `LIVE = true` in `src/scenes/s6.texts.ts` (the demo-mode footnote goes away with it); adjust `SHOTS.live` crops in `src/scenes/s6.tsx` if needed.
- All strings live in `src/scenes/sN.texts.ts`; scene timing in `src/timeline.ts`.
