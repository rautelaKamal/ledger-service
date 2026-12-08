import { AbsoluteFill, Composition, Sequence } from 'remotion';
import { C, FPS, H, W } from './theme';
import { SCENES, TOTAL } from './timeline';
import { S1 } from './scenes/s1';
import { S2 } from './scenes/s2';
import { S3 } from './scenes/s3';
import { S4 } from './scenes/s4';
import { S5 } from './scenes/s5';
import { S6 } from './scenes/s6';
import { S7 } from './scenes/s7';
import { S8 } from './scenes/s8';

const BY_ID: Record<string, React.FC> = {
  's1-credits': S1, 's2-title': S2, 's3-guarantees': S3, 's4-outbox': S4,
  's5-reconcile': S5, 's6-assistant': S6, 's7-k8s': S7, 's8-outro': S8,
};

const LedgerDemo: React.FC = () => (
  <AbsoluteFill style={{ background: C.paper }}>
    {SCENES.map((s) => {
      const Scene = BY_ID[s.id];
      return (
        <Sequence key={s.id} from={s.from} durationInFrames={s.duration} name={s.id}>
          <Scene />
        </Sequence>
      );
    })}
  </AbsoluteFill>
);

export const Root: React.FC = () => (
  <Composition id="LedgerDemo" component={LedgerDemo} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
);
