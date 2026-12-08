// The one place scene timing lives (BRIEF.md shot list). Frames at 30 fps.
// scripts/check.mjs reads this file: scenes must tile 0..TOTAL with no gap or overlap.
export const SCENES = [
  { id: 's1-credits', from: 0, duration: 272 },
  { id: 's2-title', from: 272, duration: 222 },
  { id: 's3-guarantees', from: 494, duration: 360 },
  { id: 's4-outbox', from: 854, duration: 360 },
  { id: 's5-reconcile', from: 1214, duration: 210 },
  { id: 's6-assistant', from: 1424, duration: 420 },
  { id: 's7-k8s', from: 1844, duration: 225 },
  { id: 's8-outro', from: 2069, duration: 181 },
] as const;
export const TOTAL = 2250;
