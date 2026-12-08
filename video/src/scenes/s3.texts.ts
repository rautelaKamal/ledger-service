import type { Text } from '../texts';
// Hex values copied from theme.ts (not imported: theme.ts loads font CSS, which plain node can't).
const C = { paper: '#0b1120', surface: '#111a2e', ink: '#e6eaf4', inkSoft: '#a7b1c8', moneyIn: '#4cc38a', stamp: '#a894f0' } as const;

// Three captions from README.md, one at a time, in the bottom-left panel.
// Caption i fades in over [a, a+12], is readable [inAt, outAt], fades out over [outAt, outAt+10].
const BOX: [number, number, number, number] = [96 / 1920, 840 / 1080, 1300 / 1920, 120 / 1080];
const base = { scene: 's3-guarantees', box: BOX, lineHeightPct: (50 / 1080) * 100, fg: C.ink, bg: C.paper };
export const TEXTS: Text[] = [
  // README has "(`BIGINT`)" with backticks; drawn without them, so no source.
  { ...base, key: 'paise', text: 'Money is always stored as integer paise (BIGINT)', inAt: 22, outAt: 114 },
  { ...base, key: 'commit', text: 'every transaction balances at COMMIT', inAt: 136, outAt: 226, source: 'README.md' },
  { ...base, key: 'negative', text: 'user balances never go negative', inAt: 248, outAt: 340, source: 'README.md' },
];
