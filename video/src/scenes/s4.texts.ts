import type { Text } from '../texts';
// Hex values copied from theme.ts (not imported: theme.ts loads font CSS, which plain node can't).
const C = { paper: '#0b1120', surface: '#111a2e', ink: '#e6eaf4', inkSoft: '#a7b1c8', moneyIn: '#4cc38a', stamp: '#a894f0' } as const;

// Number card after the Outbox zoom. All numbers from docs/STEP-06A-EXPLAINED.md, "Before and
// after" table: round 2 (second value of each "round 1 · round 2" cell), Before vs After columns.
const DOC = 'docs/STEP-06A-EXPLAINED.md';
export const S4_OUT = 348; // everything readable until here, then fades out by 358
const px = (n: number) => (n / 1080) * 100;
const b = (x: number, y: number, w: number, h: number): [number, number, number, number] => [x / 1920, y / 1080, w / 1920, h / 1080];
const S = 's4-outbox';
export const TEXTS: Text[] = [
  { scene: S, key: 'label1', text: 'Top-ups confirmed in time', inAt: 140, outAt: S4_OUT, source: DOC, box: b(200, 156, 1520, 76), lineHeightPct: px(60), fg: C.ink, bg: C.paper },
  { scene: S, key: 'beforeTag', text: 'Before:', inAt: 152, outAt: S4_OUT, box: b(200, 256, 600, 50), lineHeightPct: px(36), fg: C.inkSoft, bg: C.paper },
  { scene: S, key: 'before', text: '8 of 119', inAt: 152, outAt: S4_OUT, source: DOC, box: b(200, 306, 600, 160), lineHeightPct: px(136), fg: C.ink, bg: C.paper },
  { scene: S, key: 'afterTag', text: 'After:', inAt: 214, outAt: S4_OUT, box: b(1000, 256, 720, 50), lineHeightPct: px(36), fg: C.inkSoft, bg: C.paper },
  { scene: S, key: 'after', text: '121 of 121', inAt: 214, outAt: S4_OUT, source: DOC, box: b(1000, 306, 720, 160), lineHeightPct: px(136), fg: C.moneyIn, bg: C.paper },
  { scene: S, key: 'note1', text: 'Same k6 load, round 2 · docs/STEP-06A-EXPLAINED.md', inAt: 226, outAt: S4_OUT, box: b(200, 484, 1520, 46), lineHeightPct: px(34), fg: C.inkSoft, bg: C.paper },
  { scene: S, key: 'label2', text: 'Failed transfers, replay mismatches, dead rows', inAt: 256, outAt: S4_OUT, source: DOC, box: b(200, 636, 1520, 76), lineHeightPct: px(60), fg: C.ink, bg: C.paper },
  { scene: S, key: 'zeros', text: '0, 0, 0', inAt: 266, outAt: S4_OUT, source: DOC, box: b(200, 726, 900, 150), lineHeightPct: px(128), fg: C.moneyIn, bg: C.paper },
  { scene: S, key: 'note2', text: 'every setup, both rounds', inAt: 276, outAt: S4_OUT, box: b(200, 888, 1520, 46), lineHeightPct: px(34), fg: C.inkSoft, bg: C.paper },
];
