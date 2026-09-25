import { AbsoluteFill } from "remotion";
import { Body, Headline, Wordmark } from "../components";
import { useEnter, useIsVertical } from "../theme";

export const Reveal: React.FC = () => {
  const vertical = useIsVertical();
  const logo = useEnter(0, 12);
  return (
    <AbsoluteFill
      style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", padding: 80 }}
    >
      <Wordmark
        height={vertical ? 150 : 130}
        style={{
          opacity: logo,
          transform: `scale(${0.7 + logo * 0.3})`,
          marginBottom: 70,
        }}
      />
      <Headline
        text={vertical ? "Upravljanje kluba\n*brez* tajnice." : "Upravljanje kluba *brez* tajnice."}
        size={vertical ? 110 : 120}
        align="center"
        delay={16}
      />
      <Body delay={34} align="center" maxWidth={1100}>
        Člani, plačila in opomniki — vse v enem sistemu.
      </Body>
    </AbsoluteFill>
  );
};
