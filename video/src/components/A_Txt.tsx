import type { Text } from '../texts';
import { H, W } from '../theme';

/** Draws a Text entry exactly inside its declared box (fractions of 1920x1080),
 * at the font size its lineHeightPct declares, so the checker's numbers are what is drawn. */
export const A_Txt: React.FC<{ t: Text; style?: React.CSSProperties; children?: React.ReactNode }> = ({ t, style, children }) => {
  const [x, y, w, h] = t.box;
  return (
    <div style={{
      position: 'absolute', left: x * W, top: y * H, width: w * W, height: h * H,
      fontSize: (t.lineHeightPct * H) / 100, lineHeight: 1.18, color: t.fg, ...style,
    }}>
      {children ?? t.text}
    </div>
  );
};

export const A_byKey = (ts: Text[]) => {
  const m: Record<string, Text> = {};
  for (const t of ts) m[t.key] = t;
  return (k: string) => {
    const t = m[k];
    if (!t) throw new Error(`no text ${k}`);
    return t;
  };
};
