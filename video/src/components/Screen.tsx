import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';

/** A real screenshot filmed by a virtual camera. Each key is a rectangle of the
 * source image (source pixels) that fills the frame box at that frame; between keys the
 * camera eases. Aspect of the rect should match the box (box defaults to 1920x1080). */
export type Rect = { x: number; y: number; w: number };
export const Screen: React.FC<{
  src: string; srcW: number; keys: { f: number; r: Rect }[];
  boxW?: number; boxH?: number; style?: React.CSSProperties;
}> = ({ src, srcW, keys, boxW = 1920, boxH = 1080, style }) => {
  const f = useCurrentFrame();
  const fs = keys.map((k) => k.f);
  const ease = { easing: Easing.inOut(Easing.cubic), extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
  const pick = (p: keyof Rect) => (keys.length === 1 ? keys[0].r[p] : interpolate(f, fs, keys.map((k) => k.r[p]), ease));
  const x = pick('x'), y = pick('y'), w = pick('w');
  const s = boxW / w;
  return (
    <AbsoluteFill style={{ width: boxW, height: boxH, overflow: 'hidden', ...style }}>
      <Img src={staticFile(src)} style={{ position: 'absolute', left: 0, top: 0, width: srcW * s, transform: `translate(${-x * s}px, ${-y * s}px)`, transformOrigin: '0 0' }} />
    </AbsoluteFill>
  );
};
