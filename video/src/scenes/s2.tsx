import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from 'remotion';
import { C, FONT } from '../theme';
import { A_Txt, A_byKey } from '../components/A_Txt';
import { TEXTS, S2_OUT } from './s2.texts';

const T = A_byKey(TEXTS);
const clamp = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };

/** Kinetic words: word i starts at start + i*step and is fully in 8 f later. */
const Words: React.FC<{ text: string; start: number; step: number; hi?: string[] }> = ({ text, start, step, hi = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {text.split(' ').map((w, i) => {
        const p = interpolate(f, [start + i * step, start + i * step + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
        return (
          <span key={i} style={{ display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 18}px)`, marginRight: '0.28em', color: hi.includes(w) ? C.stamp : undefined }}>
            {w}
          </span>
        );
      })}
    </>
  );
};

export const S2: React.FC = () => {
  const f = useCurrentFrame();
  const out = interpolate(f, [S2_OUT, S2_OUT + 14], [1, 0], clamp);
  const title = interpolate(f, [10, 24], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const rule = interpolate(f, [18, 40], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  // line1: 8 words, start 22, step 3 -> last word fully in at 22+21+8 = 51 (<= inAt 54)
  // line2: 12 words, start 30, step 3 -> last word fully in at 30+33+8 = 71; inAt 70 is the last
  // word at 7/8 of its fade, so use start 29: 29+33+8 = 70.
  return (
    <AbsoluteFill style={{ background: C.paper, opacity: out }}>
      <A_Txt t={T('title')} style={{ fontFamily: FONT.display, fontWeight: 600, textAlign: 'center', letterSpacing: '0.02em', lineHeight: 1.2, opacity: title, transform: `scale(${0.96 + 0.04 * title})` }} />
      <div style={{ position: 'absolute', left: 960 - 160 * rule, top: 478, width: 320 * rule, height: 4, background: C.stamp, borderRadius: 2 }} />
      <A_Txt t={T('line1')} style={{ fontFamily: FONT.body, textAlign: 'center', whiteSpace: 'nowrap' }}>
        <Words text={T('line1').text} start={22} step={3} />
      </A_Txt>
      <A_Txt t={T('line2')} style={{ fontFamily: FONT.body, textAlign: 'center', whiteSpace: 'nowrap' }}>
        <Words text={T('line2').text} start={29} step={3} />
      </A_Txt>
    </AbsoluteFill>
  );
};
