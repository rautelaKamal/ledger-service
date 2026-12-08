import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { C, FONT } from '../theme';
import { Screen, type Rect } from '../components/Screen';
import { useIn } from '../components/Fade';
import { B_Glow } from '../components/B_Glow';
import { rectAt, toFrame } from '../components/B_cam';
import { T, TEXTS } from './s5.texts';

// Source: web/6-system-desktop-dark.png, 1366 x 1356. Reconciliation block: y 545-900.
const SRC = 'screens/6-system-desktop-dark.png';
const SRC_W = 1366;
const KEYS: { f: number; r: Rect }[] = [
  { f: 0, r: { x: 300, y: 470, w: 1000 } }, // whole block, heading to button
  { f: 86, r: { x: 330, y: 585, w: 680 } }, // pushed in: stamp + five checks
];
const STAMP: [number, number, number, number] = [362, 651, 475, 702]; // "0 problems", source px
// The five check rows (source px): y bands, text runs x 360..765. Background is C.paper.
const ROWS = [707, 736, 765, 794, 822];
const ROW_H = 29;
const TICK0 = 100; // first check revealed; one every 16 f (lands by f164)

const CheckMasks: React.FC = () => {
  const f = useCurrentFrame();
  const r = rectAt(KEYS, f);
  return (
    <>
      {ROWS.map((y, i) => {
        const at = TICK0 + i * 16;
        const p = interpolate(f, [at, at + 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        if (p >= 1) return null;
        const a = toFrame(r, 358 + (770 - 358) * p, y);
        const b = toFrame(r, 772, y + ROW_H);
        return <div key={i} style={{ position: 'absolute', left: a.x, top: a.y, width: b.x - a.x, height: b.y - a.y, background: C.paper }} />;
      })}
    </>
  );
};

export const S5: React.FC = () => {
  const cap = useIn(TEXTS[0].inAt - 12, 12); // fully readable from inAt
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <Screen src={SRC} srcW={SRC_W} keys={KEYS} />
      <CheckMasks />
      <B_Glow keys={KEYS} box={STAMP} from={30} />
      <div style={{
        position: 'absolute', left: 1258, top: 322, width: 596, padding: '28px 36px', boxSizing: 'border-box',
        background: C.surface, border: `2px solid ${C.rule}`, borderLeft: `6px solid ${C.stamp}`, borderRadius: 10, ...cap,
      }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 600, fontSize: 68, lineHeight: 1.0, color: C.ink }}>{T.caption}</div>
      </div>
    </AbsoluteFill>
  );
};
