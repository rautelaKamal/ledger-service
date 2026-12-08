import { Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import type { Rect } from './Screen';

/** Like Screen, but children are drawn in the screenshot's own pixel coordinates,
 * so an overlay (a highlight box) stays glued to the UI while the camera moves. */
export const A_Camera: React.FC<{
  src: string; srcW: number; srcH: number; keys: { f: number; r: Rect }[];
  boxW: number; boxH: number; style?: React.CSSProperties; children?: React.ReactNode;
}> = ({ src, srcW, srcH, keys, boxW, boxH, style, children }) => {
  const f = useCurrentFrame();
  const fs = keys.map((k) => k.f);
  const opt = { easing: Easing.inOut(Easing.cubic), extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
  const pick = (p: keyof Rect) => (keys.length === 1 ? keys[0].r[p] : interpolate(f, fs, keys.map((k) => k.r[p]), opt));
  const x = pick('x'), y = pick('y'), w = pick('w');
  const s = boxW / w;
  return (
    <div style={{ position: 'absolute', width: boxW, height: boxH, overflow: 'hidden', ...style }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: srcW, height: srcH, transformOrigin: '0 0', transform: `scale(${s}) translate(${-x}px, ${-y}px)` }}>
        <Img src={staticFile(src)} style={{ position: 'absolute', left: 0, top: 0, width: srcW, height: srcH }} />
        {children}
      </div>
    </div>
  );
};
