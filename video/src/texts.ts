// Every on-screen string, gathered from each scene's sN.texts.ts. Scenes render their
// strings from those files, so scripts/check.ts checks exactly what is drawn:
// - readable time: outAt - inAt >= 0.3 s per word + 0.5 s (frames, scene-relative)
// - every item with `source` must appear character for character in that file (repo-relative).
export type Text = {
  scene: string; key: string; text: string;
  inAt: number; outAt: number; // scene-relative frames: fully readable from inAt until outAt
  source?: string; // repo-relative file the text must appear in, character for character
  box: [number, number, number, number]; // x, y, w, h as fractions of 1920x1080
  lineHeightPct: number; // cap line height as % of frame height (font px * 1.0 / 1080 * 100)
  fg?: string; bg?: string; // hex, for contrast
};
import { TEXTS as s1 } from './scenes/s1.texts';
import { TEXTS as s2 } from './scenes/s2.texts';
import { TEXTS as s3 } from './scenes/s3.texts';
import { TEXTS as s4 } from './scenes/s4.texts';
import { TEXTS as s5 } from './scenes/s5.texts';
import { TEXTS as s6 } from './scenes/s6.texts';
import { TEXTS as s7 } from './scenes/s7.texts';
import { TEXTS as s8 } from './scenes/s8.texts';
export const TEXTS: Text[] = [...s1, ...s2, ...s3, ...s4, ...s5, ...s6, ...s7, ...s8];
