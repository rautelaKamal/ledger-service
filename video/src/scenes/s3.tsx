import { AbsoluteFill } from 'remotion';
import { C, FONT } from '../theme';
import { Screen } from '../components/Screen';
import { A_Txt } from '../components/A_Txt';
import { useIn } from '../components/Fade';
import { TEXTS } from './s3.texts';

const Caption: React.FC<{ i: number }> = ({ i }) => {
  const t = TEXTS[i];
  const st = useIn(t.inAt - 12, 12, t.outAt + 10, 10);
  return (
    <A_Txt t={t} style={{ fontFamily: FONT.body, fontWeight: 500, display: 'flex', alignItems: 'center', ...st }}>
      <span style={{ borderLeft: `5px solid ${C.stamp}`, paddingLeft: 28 }}>{t.text}</span>
    </A_Txt>
  );
};

export const S3: React.FC = () => (
  <AbsoluteFill style={{ background: C.paper }}>
    {/* Balance card + 30-day chart, then a slow pan down into the passbook. */}
    <Screen
      src="screens/2-overview-desktop-dark.png" srcW={1366}
      keys={[
        { f: 0, r: { x: 290, y: 40, w: 1076 } },
        { f: 50, r: { x: 290, y: 40, w: 1076 } },
        { f: 359, r: { x: 340, y: 690, w: 920 } },
      ]}
    />
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 480, background: `linear-gradient(to top, ${C.paper} 0%, ${C.paper} 45%, ${C.paper}00 100%)` }} />
    {TEXTS.map((_, i) => <Caption key={i} i={i} />)}
  </AbsoluteFill>
);
