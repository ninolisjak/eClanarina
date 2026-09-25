import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Headline } from "../components";
import { C, sans, useEnter, useIsVertical } from "../theme";

const PAINS = [
  { text: "Excel z 20 zavihki", rot: -3 },
  { text: "Ročno pisani opomniki", rot: 2 },
  { text: "Kdo je sploh že plačal?", rot: -1.5 },
];

export const Hook: React.FC = () => {
  const vertical = useIsVertical();
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        padding: 80,
      }}
    >
      <Headline
        text={vertical ? "Vsak mesec\nista zgodba." : "Vsak mesec ista zgodba."}
        size={vertical ? 120 : 130}
        align="center"
        delay={2}
      />
      <div
        style={{
          display: "flex",
          flexDirection: vertical ? "column" : "row",
          gap: vertical ? 34 : 40,
          marginTop: 80,
          alignItems: "center",
        }}
      >
        {PAINS.map((p, i) => (
          <PainNote key={p.text} {...p} delay={18 + i * 8} strikeAt={62 + i * 6} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

const PainNote: React.FC<{
  text: string;
  rot: number;
  delay: number;
  strikeAt: number;
}> = ({ text, rot, delay, strikeAt }) => {
  const frame = useCurrentFrame();
  const s = useEnter(delay, 11);
  const strike = interpolate(frame, [strikeAt, strikeAt + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "relative",
        padding: "26px 40px",
        background: C.white,
        border: `1.5px solid ${C.border}`,
        borderRadius: 20,
        boxShadow: "0 18px 40px -16px rgba(15,23,42,0.2)",
        fontFamily: sans,
        fontSize: 38,
        fontWeight: 500,
        color: interpolate(strike, [0, 1], [0, 1]) > 0.5 ? C.muted : C.ink,
        transform: `rotate(${rot}deg) scale(${0.6 + s * 0.4})`,
        opacity: s,
        whiteSpace: "nowrap",
      }}
    >
      {text}
      <div
        style={{
          position: "absolute",
          left: 28,
          top: "50%",
          height: 5,
          borderRadius: 3,
          width: `calc((100% - 56px) * ${strike})`,
          background: C.red,
        }}
      />
    </div>
  );
};
