import { AbsoluteFill, Sequence } from "remotion";
import { Background, SceneFade } from "./components";
import { Hook } from "./scenes/Hook";
import { Reveal } from "./scenes/Reveal";
import { Members } from "./scenes/Members";
import { UpnQr } from "./scenes/UpnQr";
import { Reminders } from "./scenes/Reminders";
import { Dashboard } from "./scenes/Dashboard";
import { Savings } from "./scenes/Savings";
import { Cta } from "./scenes/Cta";

// Scene lengths in frames (30 fps). Change a number here and everything after it shifts.
const SCENES = [
  { C: Hook, d: 120 },
  { C: Reveal, d: 120 },
  { C: Members, d: 165 },
  { C: UpnQr, d: 165 },
  { C: Reminders, d: 165 },
  { C: Dashboard, d: 165 },
  { C: Savings, d: 150 },
  { C: Cta, d: 165 },
];

export const TOTAL_FRAMES = SCENES.reduce((sum, s) => sum + s.d, 0);

export const KlubisPromo: React.FC = () => {
  let from = 0;
  return (
    <AbsoluteFill>
      <Background />
      {SCENES.map(({ C: Scene, d }, i) => {
        const start = from;
        from += d;
        const last = i === SCENES.length - 1;
        return (
          <Sequence key={i} from={start} durationInFrames={d}>
            <SceneFade duration={d} fadeIn={i === 0 ? 1 : 12} fadeOut={last ? 1 : 12}>
              <Scene />
            </SceneFade>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
