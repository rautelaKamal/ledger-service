import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { C, FONT } from '../theme';
import { T } from './s8.texts';

export const S8: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 30], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: C.paper, alignItems: 'center', justifyContent: 'center', opacity: o }}>
      <div style={{ fontFamily: FONT.display, fontWeight: 600, fontSize: 84, color: C.ink, transform: `translateY(${(1 - o) * 24}px)` }}>{T.repo}</div>
      <div style={{ width: 180, height: 4, background: C.stamp, margin: '34px 0 30px', borderRadius: 2 }} />
      <div style={{ fontFamily: FONT.body, fontWeight: 500, fontSize: 44, color: C.inkSoft, display: 'flex', gap: 26 }}>
        {T.stack.map((s, i) => (
          <span key={s.key} style={{ display: 'flex', gap: 26 }}>
            {i > 0 ? <span style={{ color: C.stamp }}>·</span> : null}
            <span>{s.text}</span>
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
