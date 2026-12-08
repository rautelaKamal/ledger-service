import type { Text } from '../texts';
import { P as C } from '../components/B_palette';

// Scene 8 (181 f): outro. The repo URL is the git remote; "Postgres 17" is in README.md.
const S = 's8-outro';
export const T = {
  repo: 'github.com/rautelaKamal/ledger-service',
  stack: [
    { key: 'ts', text: 'TypeScript' },
    { key: 'pg', text: 'Postgres 17', source: 'README.md' },
    { key: 'py', text: 'Python agent' },
    { key: 'k8s', text: 'Kubernetes (kind)' },
  ],
} as const;

export const TEXTS: Text[] = [
  { scene: S, key: 'repo', text: T.repo, inAt: 30, outAt: 181, box: [0.15, 0.4, 0.7, 0.1], lineHeightPct: 7.78, fg: C.ink, bg: C.paper },
  ...T.stack.map((s, i): Text => ({
    scene: S, key: s.key, text: s.text, ...('source' in s ? { source: s.source } : {}),
    inAt: 30, outAt: 181, box: [0.17 + i * 0.17, 0.56, 0.16, 0.05], lineHeightPct: 4.07, fg: C.inkSoft, bg: C.paper,
  })),
];
