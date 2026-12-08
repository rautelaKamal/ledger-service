import { interpolate, useCurrentFrame } from 'remotion';
/** Opacity + 24px rise in over `dur` frames from `at`; optional fade out ending at `outEnd`. */
export const useIn = (at: number, dur = 12, outEnd?: number, outDur = 10) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const out = outEnd === undefined ? 1 : interpolate(f, [outEnd - outDur, outEnd], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return { opacity: o * out, transform: `translateY(${(1 - o) * 24}px)` };
};
