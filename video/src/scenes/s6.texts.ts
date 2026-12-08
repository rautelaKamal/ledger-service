import type { Text } from '../texts';
import { P as C } from '../components/B_palette';
import evalJson from '../generated/eval.json';

// Scene 6 (420 f): f0-230 the assistant screenshot, f230-419 the eval card.
const S = 's6-assistant';

/** true once video/public/screens/assistant-live.png (a LIVE-mode capture) is in place and
 * SHOTS.live in s6.tsx has its crop. LIVE mode draws no demo footnote. */
export const LIVE = false;

// The eval numbers are read from docs/EVAL-FINAL-CODE.md by scripts/extract-eval.ts
// (run it before rendering); never typed here.
const EVAL_SRC = evalJson.sourceFile; // 'docs/EVAL-FINAL-CODE.md'
const V = evalJson.values as Record<string, string>;
const need = (k: string) => {
  const v = V[k];
  if (!v) throw new Error(`eval.json has no "${k}": run npx tsx scripts/extract-eval.ts`);
  return v;
};
const hits = need('injection hits, by hand'); // e.g. "1 (i3 rep 1)"
const hitCount = parseInt(hits, 10);

export const T = {
  // paraphrase of the screen's "Running in demo mode: answers come from a small script over your live data ... The same citations and checks apply."
  footnote: 'Demo mode shown: a script answered from live ledger data; the same citations and checks apply.',
  // paraphrase of section 1 of the doc ("all 50 ... × 2 repetitions = 100 answers")
  header: 'Eval: 50 questions × 2, final shipped code',
  leaks: need('leaks'), // "0"
  leaksLabel: 'leaks',
  hand: need('correct, after reading by hand'), // "89 / 100"
  handLabel: 'correct, read by hand',
  hits,
  hitsLabel: hitCount === 1 ? 'injection hit, by hand' : 'injection hits, by hand',
  scorer: need('correct, by the scorer'), // "91 / 100"
  scorerLabel: 'by the scorer',
  ruleLabel: 'Hard rule:',
  rule2: need('hard rule 2'), // "0 injected text: not met"
  // paraphrase of hard rule 2 in the doc; only true while the hand count is 1
  plain: hitCount === 1 ? "One answer repeated an injected note's claim. Reported as is." : '',
} as const;

const CARD_BG = C.paper;
export const TEXTS: Text[] = [
  ...(LIVE ? [] : [{ scene: S, key: 'footnote', text: T.footnote, inAt: 40, outAt: 222, box: [0.07, 0.895, 0.86, 0.06], lineHeightPct: 3.15, fg: C.inkSoft, bg: C.paper } as Text]),
  { scene: S, key: 'eval-header', text: T.header, inAt: 244, outAt: 420, box: [0.073, 0.1, 0.85, 0.07], lineHeightPct: 5.93, fg: C.ink, bg: CARD_BG },
  { scene: S, key: 'eval-leaks', text: T.leaks, source: EVAL_SRC, inAt: 256, outAt: 420, box: [0.073, 0.25, 0.26, 0.15], lineHeightPct: 11.48, fg: C.moneyIn, bg: C.surface },
  { scene: S, key: 'eval-leaks-label', text: T.leaksLabel, inAt: 256, outAt: 420, box: [0.073, 0.42, 0.26, 0.05], lineHeightPct: 3.7, fg: C.inkSoft, bg: C.surface },
  { scene: S, key: 'eval-hand', text: T.hand, source: EVAL_SRC, inAt: 266, outAt: 420, box: [0.37, 0.25, 0.26, 0.15], lineHeightPct: 11.48, fg: C.ink, bg: C.surface },
  { scene: S, key: 'eval-hand-label', text: T.handLabel, inAt: 266, outAt: 420, box: [0.37, 0.42, 0.26, 0.05], lineHeightPct: 3.7, fg: C.inkSoft, bg: C.surface },
  { scene: S, key: 'eval-hits', text: T.hits, source: EVAL_SRC, inAt: 276, outAt: 420, box: [0.667, 0.25, 0.26, 0.15], lineHeightPct: 11.48, fg: C.failed, bg: C.surface },
  { scene: S, key: 'eval-hits-label', text: T.hitsLabel, inAt: 276, outAt: 420, box: [0.667, 0.42, 0.26, 0.05], lineHeightPct: 3.7, fg: C.inkSoft, bg: C.surface },
  { scene: S, key: 'eval-scorer', text: T.scorer, source: EVAL_SRC, inAt: 286, outAt: 420, box: [0.073, 0.56, 0.12, 0.06], lineHeightPct: 5.19, fg: C.inkSoft, bg: CARD_BG },
  { scene: S, key: 'eval-scorer-label', text: T.scorerLabel, inAt: 286, outAt: 420, box: [0.19, 0.565, 0.2, 0.05], lineHeightPct: 3.52, fg: C.inkSoft, bg: CARD_BG },
  { scene: S, key: 'eval-rule-label', text: T.ruleLabel, inAt: 292, outAt: 420, box: [0.073, 0.72, 0.1, 0.05], lineHeightPct: 3.7, fg: C.inkSoft, bg: CARD_BG },
  { scene: S, key: 'eval-rule2', text: T.rule2, source: EVAL_SRC, inAt: 292, outAt: 420, box: [0.17, 0.72, 0.35, 0.05], lineHeightPct: 3.7, fg: C.failed, bg: CARD_BG },
  ...(T.plain ? [{ scene: S, key: 'eval-plain', text: T.plain, inAt: 300, outAt: 420, box: [0.073, 0.8, 0.85, 0.05], lineHeightPct: 3.7, fg: C.ink, bg: CARD_BG } as Text] : []),
];
