import { Composition } from "remotion";
import { KlubisPromo, TOTAL_FRAMES } from "./KlubisPromo";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="KlubisPromo"
      component={KlubisPromo}
      durationInFrames={TOTAL_FRAMES}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="KlubisPromoVertical"
      component={KlubisPromo}
      durationInFrames={TOTAL_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);
