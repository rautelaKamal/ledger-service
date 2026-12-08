import type { Text } from '../texts';
import { P as C } from '../components/B_palette';

// Scene 5 (210 f): the Reconciliation block of web/6-system-desktop-dark.png.
// The stamp and the five checks are the screenshot itself; only the caption is drawn.
const S = 's5-reconcile';
export const T = {
  // paraphrase of the screen's "Five checks, read-only, over the whole ledger."
  caption: 'Five read-only checks over the whole ledger',
} as const;

export const TEXTS: Text[] = [
  { scene: S, key: 'caption', text: T.caption, inAt: 104, outAt: 210, box: [0.655, 0.3, 0.31, 0.25], lineHeightPct: 6.3, fg: C.ink, bg: C.surface },
];
