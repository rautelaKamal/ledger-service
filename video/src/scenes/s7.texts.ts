import type { Text } from '../texts';
import { P as C } from '../components/B_palette';

// Scene 7 (225 f): Grafana during a step 6a "after" run, with the step 6b k6 result.
const S = 's7-k8s';
export const T = {
  title: 'Kubernetes autoscaling demo',
  result: '24,654 requests, 0 failed', // docs/STEP-06B-EXPLAINED.md: "k6 during the demo: **24,654 requests, 0 failed**"
  credit: 'k6 · docs/STEP-06B-EXPLAINED.md',
  // the screenshot's own caption in docs/STEP-06A-EXPLAINED.md, so it is not taken for the k8s run
  shot: 'The dashboard during an "after" run',
  shotCredit: 'Grafana · docs/STEP-06A-EXPLAINED.md',
} as const;

export const TEXTS: Text[] = [
  { scene: S, key: 'title', text: T.title, inAt: 24, outAt: 225, box: [0.05, 0.71, 0.5, 0.05], lineHeightPct: 4.07, fg: C.inkSoft, bg: C.surface },
  { scene: S, key: 'result', text: T.result, source: 'docs/STEP-06B-EXPLAINED.md', inAt: 34, outAt: 225, box: [0.05, 0.77, 0.51, 0.09], lineHeightPct: 8.52, fg: C.ink, bg: C.surface },
  { scene: S, key: 'credit', text: T.credit, inAt: 44, outAt: 225, box: [0.05, 0.87, 0.5, 0.04], lineHeightPct: 3.15, fg: C.inkSoft, bg: C.surface },
  { scene: S, key: 'shot', text: T.shot, source: 'docs/STEP-06A-EXPLAINED.md', inAt: 24, outAt: 225, box: [0.6, 0.83, 0.37, 0.045], lineHeightPct: 3.15, fg: C.ink, bg: C.paper },
  { scene: S, key: 'shot-credit', text: T.shotCredit, inAt: 24, outAt: 225, box: [0.6, 0.88, 0.37, 0.04], lineHeightPct: 3.15, fg: C.inkSoft, bg: C.paper },
];
