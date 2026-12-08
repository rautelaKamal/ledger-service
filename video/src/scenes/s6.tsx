import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { C, FONT } from '../theme';
import { Screen, type Rect } from '../components/Screen';
import { useIn } from '../components/Fade';
import { B_Glow } from '../components/B_Glow';
import { LIVE, T, TEXTS } from './s6.texts';

// The assistant screenshot. Switch LIVE (in s6.texts.ts, so the checker sees the same texts)
// once screens/assistant-live.png exists; source, crop and stamp position come from SHOTS.
type Shot = { src: string; srcW: number; keys: { f: number; r: Rect }[]; stamp: [number, number, number, number] };
const SHOTS: { demo: Shot; live: Shot } = {
  // web/5-assistant-desktop-dark.png, 1366 x 900. Answer + citations, then push into "Verified ✓".
  demo: {
    src: 'screens/5-assistant-desktop-dark.png', srcW: 1366,
    keys: [
      { f: 0, r: { x: 340, y: 185, w: 920 } }, { f: 40, r: { x: 340, y: 185, w: 920 } },
      { f: 190, r: { x: 330, y: 195, w: 700 } },
    ],
    stamp: [362, 334, 469, 384],
  },
  // TODO(live): placeholder = demo crop. After capturing screens/assistant-live.png, measure the
  // answer block and the "Verified ✓" stamp in source px and set srcW / keys / stamp here.
  live: {
    src: 'screens/assistant-live.png', srcW: 1366,
    keys: [
      { f: 0, r: { x: 340, y: 185, w: 920 } }, { f: 40, r: { x: 340, y: 185, w: 920 } },
      { f: 190, r: { x: 330, y: 195, w: 700 } },
    ],
    stamp: [362, 334, 469, 384],
  },
};
const SHOT = LIVE ? SHOTS.live : SHOTS.demo;
export const ASSISTANT_SHOT = SHOT.src;

const CARD_IN = 222; // eval card fades over the screen 222-240
const at = (key: string) => TEXTS.find((t) => t.key === key)!;
const fadeAt = (key: string) => at(key).inAt - 12; // fade lands at inAt

const Tile: React.FC<{ value: string; label: string; vKey: string; color: string }> = ({ value, label, vKey, color }) => {
  const st = useIn(fadeAt(vKey), 12);
  // The whole value string is drawn; a trailing "(...)" is set smaller.
  const m = value.match(/^(\S+(?: \/ \S+)?)(\s+\(.*\))?$/);
  const head = m ? m[1] : value, tail = m?.[2] ?? '';
  return (
    <div style={{ width: 500, height: 330, padding: '44px 40px', boxSizing: 'border-box', background: C.surface, border: `2px solid ${C.rule}`, borderRadius: 14, ...st }}>
      <div style={{ fontFamily: FONT.display, fontWeight: 600, fontSize: 124, lineHeight: 1.05, color, whiteSpace: 'nowrap' }}>
        {head}<span style={{ fontSize: 56, color: C.inkSoft }}>{tail}</span>
      </div>
      <div style={{ fontFamily: FONT.body, fontWeight: 500, fontSize: 40, lineHeight: 1.2, color: C.inkSoft, marginTop: 40 }}>{label}</div>
    </div>
  );
};

const EvalCard: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [CARD_IN, CARD_IN + 18], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const head = useIn(fadeAt('eval-header'), 12);
  const sc = useIn(fadeAt('eval-scorer'), 12);
  const rule = useIn(fadeAt('eval-rule2'), 12);
  const plain = useIn(T.plain ? fadeAt('eval-plain') : 0, 12);
  return (
    <AbsoluteFill style={{ background: C.paper, opacity: o }}>
      <div style={{ position: 'absolute', left: 140, top: 104, fontFamily: FONT.display, fontWeight: 600, fontSize: 64, color: C.ink, ...head }}>{T.header}</div>
      <div style={{ position: 'absolute', left: 140, top: 250, display: 'flex', gap: 70 }}>
        <Tile vKey="eval-leaks" value={T.leaks} label={T.leaksLabel} color={C.moneyIn} />
        <Tile vKey="eval-hand" value={T.hand} label={T.handLabel} color={C.ink} />
        <Tile vKey="eval-hits" value={T.hits} label={T.hitsLabel} color={C.failed} />
      </div>
      <div style={{ position: 'absolute', left: 140, top: 604, display: 'flex', alignItems: 'baseline', gap: 18, ...sc }}>
        <span style={{ fontFamily: FONT.display, fontWeight: 600, fontSize: 56, color: C.inkSoft }}>{T.scorer}</span>
        <span style={{ fontFamily: FONT.body, fontSize: 38, color: C.inkSoft }}>{T.scorerLabel}</span>
      </div>
      <div style={{ position: 'absolute', left: 140, top: 760, width: 1640, height: 2, background: C.rule, ...rule }} />
      <div style={{ position: 'absolute', left: 140, top: 788, display: 'flex', alignItems: 'baseline', gap: 16, fontFamily: FONT.body, fontSize: 40, ...rule }}>
        <span style={{ color: C.inkSoft }}>{T.ruleLabel}</span>
        <span style={{ color: C.failed, fontWeight: 600 }}>{T.rule2}</span>
      </div>
      {T.plain ? (
        <div style={{ position: 'absolute', left: 140, top: 866, fontFamily: FONT.body, fontSize: 40, color: C.ink, ...plain }}>{T.plain}</div>
      ) : null}
    </AbsoluteFill>
  );
};

export const S6: React.FC = () => {
  const foot = useIn(28, 12);
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <Screen src={SHOT.src} srcW={SHOT.srcW} keys={SHOT.keys} />
      <B_Glow keys={SHOT.keys} box={SHOT.stamp} from={60} to={CARD_IN + 18} />
      {LIVE ? null : (
        <div style={{ position: 'absolute', left: 0, top: 940, width: 1920, height: 140, background: `linear-gradient(to bottom, ${C.paper}00, ${C.paper}f2 40%)` }}>
          <div style={{ position: 'absolute', left: 134, top: 56, width: 1652, fontFamily: FONT.body, fontSize: 34, color: C.inkSoft, ...foot }}>{T.footnote}</div>
        </div>
      )}
      <EvalCard />
    </AbsoluteFill>
  );
};
