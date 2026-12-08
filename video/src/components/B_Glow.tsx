import { interpolate, useCurrentFrame } from 'remotion';
import { C } from '../theme';
import type { Rect } from './Screen';
import { rectAt, toFrame } from './B_cam';

/** A soft C.stamp glow around a stamp in a screenshot. `box` is the stamp's bounding box in
 * source px [x0, y0, x1, y1]; it follows the same camera keys as the Screen under it. */
export const B_Glow: React.FC<{
  keys: { f: number; r: Rect }[]; box: [number, number, number, number]; from: number; to?: number; angle?: number;
}> = ({ keys, box, from, to = 1e9, angle = -11 }) => {
  const f = useCurrentFrame();
  const r = rectAt(keys, f);
  const cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2;
  const p = toFrame(r, cx, cy);
  const w = (box[2] - box[0]) * p.s * 0.92, h = (box[3] - box[1]) * p.s * 0.55;
  const on = interpolate(f, [from, from + 18, to - 10, to], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const pulse = 0.75 + 0.25 * Math.sin(((f - from) / 30) * Math.PI);
  const blur = 18 * p.s * 0.35;
  return (
    <div style={{
      position: 'absolute', left: p.x - w / 2, top: p.y - h / 2, width: w, height: h, borderRadius: h * 0.3,
      transform: `rotate(${angle}deg)`, opacity: on * pulse, pointerEvents: 'none',
      boxShadow: `0 0 ${blur}px ${blur * 0.5}px ${C.stamp}88, 0 0 ${blur * 2.4}px ${blur}px ${C.stamp}44`,
    }} />
  );
};
