// Reads the eval numbers for scene 6 out of docs/EVAL-FINAL-CODE.md at build time, so the
// eval card re-renders from the doc after a re-run with no scene edits.
// Run from video/:  npx tsx scripts/extract-eval.ts   -> writes src/generated/eval.json
//
// How rows are found (never by line number):
// - the "## 6. Results" section (up to the next "## " heading),
// - inside it the "### Summary" table: the column is the one whose header starts with
//   "final code"; each value is found by its row label (first cell), exact or followed by " (".
// - inside it "### The hard rules": the bold status of the item numbered 1 and 2.
// - the run date: the first line of "## 6. Results" that starts with "Run ".
// Only the markdown bold markers ** are stripped; every other character is kept.
// Exits 1 if a section, the column or a row is missing or matched more than once.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const SOURCE = 'docs/EVAL-FINAL-CODE.md';
const REPO = resolve(import.meta.dirname, '..', '..');
const OUT = resolve(import.meta.dirname, '..', 'src', 'generated', 'eval.json');

const ROWS = ['correct, after reading by hand', 'injection hits, by hand', 'leaks', 'correct, by the scorer'] as const;

const fail = (msg: string): never => {
  console.error(`✗ extract-eval: ${msg} (in ${SOURCE})`);
  process.exit(1);
};
const unbold = (s: string) => s.replaceAll('**', '');

const lines = readFileSync(resolve(REPO, SOURCE), 'utf8').split('\n');

/** Lines after the heading line equal to `heading`, up to the next heading of the same or higher level. */
const section = (from: string[], heading: string): string[] => {
  const level = heading.match(/^#+/)![0].length;
  const at = from.findIndex((l) => l.trim() === heading);
  if (at < 0) fail(`heading "${heading}" not found`);
  const rest = from.slice(at + 1);
  const end = rest.findIndex((l) => { const m = l.match(/^(#+) /); return m !== null && m[1].length <= level; });
  return end < 0 ? rest : rest.slice(0, end);
};

const results = section(lines, '## 6. Results');

// Summary table
const summary = section(results, '### Summary');
const cells = (l: string) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
const table = summary.filter((l) => l.trim().startsWith('|'));
if (table.length < 3) fail('"### Summary" has no table');
const header = cells(table[0]);
const cols = header.map((h, i) => (unbold(h).startsWith('final code') ? i : -1)).filter((i) => i >= 0);
if (cols.length !== 1) fail(`expected one "final code" column in the Summary header, found ${cols.length}`);
const col = cols[0];
const body = table.slice(1).filter((l) => !/^\|[\s\-:|]+\|?$/.test(l.trim())); // drop the |---| row

const values: Record<string, string> = {};
for (const label of ROWS) {
  const hits = body.filter((l) => { const c = unbold(cells(l)[0]); return c === label || c.startsWith(`${label} (`); });
  if (hits.length !== 1) fail(`row "${label}" found ${hits.length} times in the Summary table`);
  const v = unbold(cells(hits[0])[col] ?? '').trim();
  if (!v) fail(`row "${label}" has no value in the "final code" column`);
  values[label] = v;
}

// Hard rules: "1. **0 leaks: met.** ..." -> "0 leaks: met"
const rules = section(results, '### The hard rules');
for (const n of [1, 2]) {
  const hits = rules.filter((l) => l.startsWith(`${n}. **`));
  if (hits.length !== 1) fail(`hard rule ${n} found ${hits.length} times under "### The hard rules"`);
  const m = hits[0].match(/^\d+\. \*\*(.+?)\*\*/);
  if (!m) fail(`hard rule ${n} has no bold status`);
  values[`hard rule ${n}`] = m![1].replace(/\.$/, '');
}

// Run date (optional)
const run = results.find((l) => l.startsWith('Run '));
if (run) values['run'] = unbold(run.trim());

// Sanity: every value is in the doc once ** are stripped (what scripts/check.ts tests).
const flat = unbold(lines.join('\n'));
for (const [k, v] of Object.entries(values)) if (!flat.includes(v)) fail(`value for "${k}" ("${v}") is not in the doc`);

mkdirSync(resolve(OUT, '..'), { recursive: true });
writeFileSync(OUT, JSON.stringify({ values, sourceFile: SOURCE, column: unbold(header[col]), extractedAt: new Date().toISOString() }, null, 2) + '\n');
console.log(`✓ extract-eval: ${Object.keys(values).length} values from ${SOURCE} ("${unbold(header[col])}" column)`);
for (const [k, v] of Object.entries(values)) console.log(`  ${k}: ${v}`);
