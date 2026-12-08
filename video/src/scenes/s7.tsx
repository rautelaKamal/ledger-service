import { AbsoluteFill } from 'remotion';
import { C, FONT } from '../theme';
import { Screen, type Rect } from '../components/Screen';
import { useIn } from '../components/Fade';
import { T, TEXTS } from './s7.texts';

// docs/images/step-06a1-dashboard-after.png, 1600 x 1960 (real Grafana during an "after" run).
// Crop: the API panels and the transfer/response panels under them (source y 292..1192),
// Ken Burns 1.00 -> 1.08 about the crop's centre over the whole scene.
const SRC = 'screens/step-06a1-dashboard-after.png';
const SRC_W = 1600;
const W0 = 1600, Y0 = 292, Z = 1.08;
const W1 = W0 / Z;
const KEYS: { f: number; r: Rect }[] = [
  { f: 0, r: { x: 0, y: Y0, w: W0 } },
  { f: 225, r: { x: (W0 - W1) / 2, y: Y0 + ((W0 - W1) * 9) / 16 / 2, w: W1 } },
];
const fadeAt = (key: string) => TEXTS.find((t) => t.key === key)!.inAt - 12;

export const S7: React.FC = () => {
  const a = useIn(fadeAt('title'), 12), b = useIn(fadeAt('result'), 12), c = useIn(fadeAt('credit'), 12), d = useIn(fadeAt('shot'), 12);
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <Screen src={SRC} srcW={SRC_W} keys={KEYS} />
      <div style={{ position: 'absolute', right: 40, bottom: 50, padding: '14px 26px', background: `${C.paper}eb`, border: `2px solid ${C.rule}`, borderRadius: 10, ...d }}>
        <div style={{ fontFamily: FONT.body, fontSize: 34, lineHeight: 1.25, color: C.ink }}>{T.shot}</div>
        <div style={{ fontFamily: FONT.body, fontSize: 34, lineHeight: 1.25, color: C.inkSoft }}>{T.shotCredit}</div>
      </div>
      <div style={{ position: 'absolute', left: 50, bottom: 50, width: 1070, padding: '30px 44px', boxSizing: 'border-box', background: `${C.surface}f5`, border: `2px solid ${C.rule}`, borderLeft: `6px solid ${C.moneyIn}`, borderRadius: 12 }}>
        <div style={{ fontFamily: FONT.body, fontWeight: 500, fontSize: 44, color: C.inkSoft, ...a }}>{T.title}</div>
        <div style={{ fontFamily: FONT.display, fontWeight: 600, fontSize: 92, lineHeight: 1.05, color: C.ink, marginTop: 6, whiteSpace: 'nowrap', ...b }}>{T.result}</div>
        <div style={{ fontFamily: FONT.body, fontSize: 34, color: C.inkSoft, marginTop: 12, ...c }}>{T.credit}</div>
      </div>
    </AbsoluteFill>
  );
};
