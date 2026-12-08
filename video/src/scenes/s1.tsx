import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from 'remotion';
import { C, FONT } from '../theme';
import { A_Camera } from '../components/A_Camera';
import { A_Txt, A_byKey } from '../components/A_Txt';
import { useIn } from '../components/Fade';
import { TEXTS, S1_DRIFT, S1_ENTER } from './s1.texts';

const T = A_byKey(TEXTS);
const LEFT_W = 1152;
const LABELS = new Set(['presents', 'starring', 'featuring']);

// Row "The two accounts together  ₹20,000.00 before, ₹20,000.00 after: not a paisa created or lost"
// in source pixels of 6-system-desktop-dark.png.
const ROW = { x: 352, y: 1252, w: 566, h: 58 };

const Highlight: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [200, 214], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{
      position: 'absolute', left: ROW.x, top: ROW.y, width: ROW.w * p, height: ROW.h,
      border: `2.5px solid ${C.stamp}`, borderRadius: 5, background: 'rgba(168,148,240,0.12)',
      opacity: p > 0 ? 1 : 0, boxSizing: 'border-box',
    }} />
  );
};

const Credit: React.FC<{ k: string; i: number }> = ({ k, i }) => {
  const t = T(k);
  const label = LABELS.has(k);
  const st = useIn(S1_ENTER(i), 12);
  return (
    <A_Txt t={t} style={{
      paddingTop: S1_DRIFT, boxSizing: 'border-box',
      fontFamily: k === 'making' ? FONT.display : FONT.body,
      fontWeight: k === 'making' ? 600 : label ? 500 : 400,
      letterSpacing: label ? '0.22em' : k === 'making' ? '0.01em' : 0,
      lineHeight: k === 'making' ? 1.12 : 1.18,
      textWrap: 'balance',
      ...st,
    }}>
      {k === 'forged' ? <span style={{ borderBottom: `3px solid ${C.stamp}`, paddingBottom: 2 }}>{t.text}</span> : t.text}
    </A_Txt>
  );
};

export const S1: React.FC = () => {
  const f = useCurrentFrame();
  const drift = interpolate(f, [0, 271], [S1_DRIFT, -S1_DRIFT]);
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <A_Camera
        src="screens/6-system-desktop-dark.png" srcW={1366} srcH={1356} boxW={LEFT_W} boxH={1080}
        keys={[
          { f: 0, r: { x: 312, y: 720, w: 780 } },
          { f: 30, r: { x: 312, y: 720, w: 780 } },
          { f: 240, r: { x: 334, y: 850, w: 600 } },
        ]}
      >
        <Highlight />
      </A_Camera>
      <div style={{ position: 'absolute', left: LEFT_W, top: 0, width: 1920 - LEFT_W, height: 1080, background: C.surface, borderLeft: `1px solid ${C.rule}` }} />
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${drift}px)` }}>
        {TEXTS.map((t, i) => <Credit key={t.key} k={t.key} i={i} />)}
      </div>
    </AbsoluteFill>
  );
};
