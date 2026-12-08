import { Easing, interpolate } from 'remotion';
import type { Rect } from './Screen';

/** The same camera maths as Screen.tsx, so overlays can sit on a point of the screenshot.
 * rectAt: the source rectangle filmed at frame f. toFrame: source px -> frame px. */
export const rectAt = (keys: { f: number; r: Rect }[], f: number): Rect => {
  if (keys.length === 1) return keys[0].r;
  const opts = { easing: Easing.inOut(Easing.cubic), extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
  const fs = keys.map((k) => k.f);
  const pick = (p: keyof Rect) => interpolate(f, fs, keys.map((k) => k.r[p]), opts);
  return { x: pick('x'), y: pick('y'), w: pick('w') };
};

export const toFrame = (r: Rect, sx: number, sy: number, boxW = 1920) => {
  const s = boxW / r.w;
  return { x: (sx - r.x) * s, y: (sy - r.y) * s, s };
};
