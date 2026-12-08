import type { Text } from '../texts';
// Hex values copied from theme.ts (not imported: theme.ts loads font CSS, which plain node can't).
const C = { paper: '#0b1120', surface: '#111a2e', ink: '#e6eaf4', inkSoft: '#a7b1c8', moneyIn: '#4cc38a', stamp: '#a894f0' } as const;

// Title card. Words stagger in (see s2.tsx); inAt is when the last word of a line is fully in.
// Everything holds to f200, then fades out over 200..214.
export const S2_OUT = 200;
export const TEXTS: Text[] = [
  {
    scene: 's2-title', key: 'title', text: 'ledger-service',
    inAt: 24, outAt: S2_OUT,
    box: [160 / 1920, 270 / 1080, 1600 / 1920, 190 / 1080], lineHeightPct: (150 / 1080) * 100,
    fg: C.ink, bg: C.paper,
  },
  {
    scene: 's2-title', key: 'line1', text: 'A payments ledger that stays correct under failure,',
    inAt: 54, outAt: S2_OUT,
    box: [160 / 1920, 520 / 1080, 1600 / 1920, 64 / 1080], lineHeightPct: (50 / 1080) * 100,
    fg: C.ink, bg: C.paper,
  },
  {
    // Owner-required wording: "whose every number is checked against the ledger".
    scene: 's2-title', key: 'line2', text: 'with an AI assistant whose every number is checked against the ledger.',
    inAt: 70, outAt: S2_OUT,
    box: [100 / 1920, 596 / 1080, 1720 / 1920, 64 / 1080], lineHeightPct: (50 / 1080) * 100,
    fg: C.ink, bg: C.paper,
  },
];
