import type { Text } from '../texts';
// Hex values copied from theme.ts (not imported: theme.ts loads font CSS, which plain node can't).
const C = { paper: '#0b1120', surface: '#111a2e', ink: '#e6eaf4', inkSoft: '#a7b1c8', moneyIn: '#4cc38a', stamp: '#a894f0' } as const;

// Right-hand credits panel (x 1216..1856 px). The column drifts by ±S1_DRIFT px over the
// scene (film-credits scroll), so each box covers its line's whole drift range.
export const S1_DRIFT = 24;
const X = 1216, WD = 640;
type L = { key: string; text: string; top: number; h: number; px: number; fg: string; source?: string };
const LINES: L[] = [
  { key: 'presents', text: 'LEDGER-SERVICE PRESENTS', top: 210, h: 44, px: 34, fg: C.inkSoft },
  // ₹20,000.00 is read off the screenshot on the left (6-system-desktop-dark.png); no doc carries it.
  { key: 'making', text: 'The making of ₹20,000.00 staying ₹20,000.00', top: 266, h: 140, px: 58, fg: C.ink },
  { key: 'starring', text: 'STARRING', top: 450, h: 44, px: 34, fg: C.inkSoft },
  { key: 'race', text: '200 concurrent transfers', top: 498, h: 56, px: 44, fg: C.ink, source: 'README.md' },
  // FEATURING lines paraphrase the README scripts table (demo:retry, demo:outbox, demo:webhooks).
  { key: 'featuring', text: 'FEATURING', top: 596, h: 44, px: 34, fg: C.inkSoft },
  { key: 'retry', text: 'one transfer sent 5 times with one key', top: 644, h: 104, px: 40, fg: C.ink },
  { key: 'outbox', text: 'a worker killed mid-flight', top: 758, h: 52, px: 40, fg: C.ink },
  { key: 'forged', text: 'a forged webhook', top: 820, h: 56, px: 40, fg: C.stamp },
];
// A credit line starts entering every 24 f from f30 (12 f fade), and stays to the cut.
export const S1_ENTER = (i: number) => 30 + 24 * i;
export const TEXTS: Text[] = LINES.map((l, i) => ({
  scene: 's1-credits', key: l.key, text: l.text,
  inAt: S1_ENTER(i) + 12, outAt: 270,
  ...(l.source ? { source: l.source } : {}),
  box: [X / 1920, (l.top - S1_DRIFT) / 1080, WD / 1920, (l.h + 2 * S1_DRIFT) / 1080],
  lineHeightPct: (l.px / 1080) * 100,
  fg: l.fg, bg: C.surface,
}));
