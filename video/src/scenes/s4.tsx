import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from 'remotion';
import { C, FONT } from '../theme';
import { Screen } from '../components/Screen';
import { A_Txt, A_byKey } from '../components/A_Txt';
import { useIn } from '../components/Fade';
import { TEXTS, S4_OUT } from './s4.texts';

const T = A_byKey(TEXTS);
const clamp = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
const NUM = new Set(['before', 'after', 'zeros']);
const HEAD = new Set(['label1', 'label2']);

const Item: React.FC<{ k: string }> = ({ k }) => {
  const t = T(k);
  const st = useIn(t.inAt - 12, 12, S4_OUT + 10, 10);
  return (
    <A_Txt t={t} style={{
      fontFamily: NUM.has(k) || HEAD.has(k) ? FONT.display : FONT.body,
      fontWeight: NUM.has(k) || HEAD.has(k) ? 600 : 400,
      letterSpacing: k.endsWith('Tag') ? '0.06em' : undefined,
      lineHeight: NUM.has(k) ? 1.1 : 1.18,
      whiteSpace: 'nowrap',
      ...st,
    }} />
  );
};

const Arrow: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [196, 212], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const o = interpolate(f, [S4_OUT, S4_OUT + 10], [1, 0], clamp);
  return (
    <svg width={160} height={60} viewBox="0 0 160 60" style={{ position: 'absolute', left: 810, top: 354, opacity: o }}>
      <line x1={8} y1={30} x2={8 + 130 * p} y2={30} stroke={C.stamp} strokeWidth={6} strokeLinecap="round" />
      <polyline points={`${118 * p},10 ${140 * p},30 ${118 * p},50`} fill="none" stroke={C.stamp} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={p} />
    </svg>
  );
};

export const S4: React.FC = () => {
  const f = useCurrentFrame();
  const screenO = interpolate(f, [118, 132], [1, 0], clamp);
  const cardO = interpolate(f, [120, 134], [0, 1], clamp);
  const rule = interpolate(f, [244, 262], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      {f < 134 && (
        <div style={{ opacity: screenO }}>
          <Screen
            src="screens/6-system-desktop-dark.png" srcW={1366}
            keys={[
              { f: 0, r: { x: 0, y: 0, w: 1366 } },
              { f: 120, r: { x: 335, y: 196, w: 920 } },
            ]}
          />
        </div>
      )}
      {f >= 120 && (
        <AbsoluteFill style={{ opacity: cardO }}>
          {['label1', 'beforeTag', 'before', 'afterTag', 'after', 'note1'].map((k) => <Item key={k} k={k} />)}
          <Arrow />
          <div style={{ position: 'absolute', left: 200, top: 584, width: 1520 * rule, height: 2, background: C.rule, opacity: interpolate(f, [S4_OUT, S4_OUT + 10], [1, 0], clamp) }} />
          {['label2', 'zeros', 'note2'].map((k) => <Item key={k} k={k} />)}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
