// The timing check, run before every render (`npm run check`; `npm run render` runs it first).
// 1. Scenes tile 0..TOTAL frames with no gap or overlap, and the film is 60–90 s at 30 fps.
// 2. Every on-screen text stays readable for at least 0.3 s per word + 0.5 s, inside its scene.
// 3. Every text with a `source` appears character for character in that file
//    (markdown bold markers ** are ignored, nothing else).
// 4. The film's line uses the approved wording and never the old one.
// Writes out/readability-items.json for Launchscene's readability_check.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { SCENES, TOTAL } from '../src/timeline';
import { TEXTS } from '../src/texts';

const FPS = 30;
const REPO = resolve(import.meta.dirname, '..', '..');
const problems: string[] = [];

// 1. tiling
let at = 0;
for (const s of SCENES) {
  if (s.from !== at) problems.push(`scene ${s.id} starts at ${s.from}, expected ${at}`);
  if (s.duration <= 0) problems.push(`scene ${s.id} has duration ${s.duration}`);
  at = s.from + s.duration;
}
if (at !== TOTAL) problems.push(`scenes end at ${at}, TOTAL is ${TOTAL}`);
if (TOTAL < 60 * FPS || TOTAL > 90 * FPS) problems.push(`film is ${TOTAL / FPS} s, outside 60–90 s`);

// 2–4. texts
const dur = Object.fromEntries(SCENES.map((s) => [s.id, s.duration]));
const fromOf = Object.fromEntries(SCENES.map((s) => [s.id, s.from]));
const sources = new Map<string, string>();
const read = (p: string) => {
  if (!sources.has(p)) sources.set(p, readFileSync(resolve(REPO, p), 'utf8').replaceAll('**', ''));
  return sources.get(p)!;
};
const rows: string[] = [];
for (const t of TEXTS) {
  const id = `${t.scene}/${t.key}`;
  if (!(t.scene in dur)) { problems.push(`${id}: unknown scene`); continue; }
  const words = t.text.trim().split(/\s+/).length;
  const need = Math.ceil((0.3 * words + 0.5) * FPS);
  const have = t.outAt - t.inAt;
  if (t.inAt < 0 || t.outAt > dur[t.scene]) problems.push(`${id}: readable ${t.inAt}–${t.outAt} is outside its scene (0–${dur[t.scene]})`);
  if (have < need) problems.push(`${id}: readable ${have} f, needs ${need} f for ${words} words — "${t.text}"`);
  if (t.source) {
    try { if (!read(t.source).includes(t.text)) problems.push(`${id}: "${t.text}" not found in ${t.source}`); }
    catch { problems.push(`${id}: cannot read source ${t.source}`); }
  }
  if (/can.?t lie/i.test(t.text)) problems.push(`${id}: uses the retired line "can't lie"`);
  rows.push(`${String(fromOf[t.scene] + t.inAt).padStart(5)}–${String(fromOf[t.scene] + t.outAt).padEnd(5)} ${(have / FPS).toFixed(1).padStart(5)} s ≥ ${(need / FPS).toFixed(1).padStart(4)} s  ${t.source ? '✓src ' : '     '}${id}: ${t.text}`);
}
const title = TEXTS.filter((t) => t.scene === 's2-title').map((t) => t.text).join(' ');
if (!title.includes('whose every number is checked against the ledger')) problems.push('s2-title: approved line "whose every number is checked against the ledger" not found');

// Launchscene readability_check items (absolute ms)
mkdirSync(resolve(import.meta.dirname, '..', 'out'), { recursive: true });
writeFileSync(
  resolve(import.meta.dirname, '..', 'out', 'readability-items.json'),
  JSON.stringify(TEXTS.map((t) => ({
    text: t.text,
    in_ms: Math.round(((fromOf[t.scene] + t.inAt) / FPS) * 1000),
    out_ms: Math.round(((fromOf[t.scene] + t.outAt) / FPS) * 1000),
    box: t.box, line_height_pct: t.lineHeightPct,
    ...(t.fg && t.bg ? { foreground: t.fg, background: t.bg } : {}),
  })), null, 2),
);

console.log(`Film: ${TOTAL} frames = ${TOTAL / FPS} s, ${SCENES.length} scenes, ${TEXTS.length} texts (${TEXTS.filter((t) => t.source).length} checked against a source)\n`);
console.log(rows.join('\n'));
if (problems.length) {
  console.error(`\n✗ ${problems.length} problem(s):\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log('\n✓ timing check passed');
