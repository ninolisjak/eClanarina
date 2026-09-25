import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Card, Headline, Kicker } from "../components";
import { C, eur, sans, useEnter, useIsVertical } from "../theme";

// Same numbers as the landing SavingsCalculator default: 100 € secretary vs 19 € plan.
const SECRETARY = 100;
const PLAN = 19;

export const Savings: React.FC = () => {
  const vertical = useIsVertical();
  const frame = useCurrentFrame();
  const left = useEnter(10);
  const right = useEnter(34);
  const total = useEnter(70, 12);
  const strike = interpolate(frame, [26, 38], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const yearly = Math.round(
    interpolate(frame, [72, 112], [0, (SECRETARY - PLAN) * 12], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  return (
    <AbsoluteFill
      style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", padding: 80, fontFamily: sans }}
    >
      <Kicker>Prihranek</Kicker>
      <Headline text="Računica je *preprosta*." size={vertical ? 96 : 104} align="center" />
      <div
        style={{
          display: "flex",
          flexDirection: vertical ? "column" : "row",
          alignItems: "center",
          gap: vertical ? 30 : 50,
          marginTop: 70,
        }}
      >
        <PriceBox
          label="Tajnica"
          price={SECRETARY}
          style={{ opacity: left, transform: `translateY(${(1 - left) * 40}px)` }}
          muted
          strike={strike}
        />
        <div style={{ fontSize: 70, color: C.muted, opacity: right, transform: vertical ? "rotate(90deg)" : undefined }}>
          →
        </div>
        <PriceBox
          label="klubis"
          price={PLAN}
          style={{ opacity: right, transform: `scale(${0.8 + right * 0.2})` }}
        />
      </div>
      <div
        style={{
          marginTop: 60,
          fontSize: vertical ? 48 : 52,
          fontWeight: 600,
          color: C.ink,
          opacity: total,
          transform: `translateY(${(1 - total) * 24}px)`,
          textAlign: "center",
        }}
      >
        <span style={{ color: C.green, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{eur(yearly)}</span>{" "}
        prihranka na leto.
      </div>
    </AbsoluteFill>
  );
};

const PriceBox: React.FC<{
  label: string;
  price: number;
  muted?: boolean;
  strike?: number;
  style?: React.CSSProperties;
}> = ({ label, price, muted, strike = 0, style }) => (
  <Card
    style={{
      width: 460,
      padding: "40px 44px",
      textAlign: "center",
      border: muted ? `1.5px solid ${C.border}` : `3px solid ${C.green}`,
      ...style,
    }}
  >
    <div style={{ fontSize: 26, fontWeight: 600, color: C.muted, textTransform: "uppercase", letterSpacing: "0.08em" }}>
      {label}
    </div>
    <div style={{ position: "relative", display: "inline-block", marginTop: 10 }}>
      <span style={{ fontSize: 110, fontWeight: 700, color: muted ? C.muted : C.green, whiteSpace: "nowrap" }}>
        {eur(price)}
      </span>
      {strike > 0 && (
        <div
          style={{
            position: "absolute",
            left: -10,
            top: "52%",
            height: 8,
            borderRadius: 4,
            width: `calc((100% + 20px) * ${strike})`,
            background: C.red,
            transform: "rotate(-8deg)",
            transformOrigin: "left center",
          }}
        />
      )}
    </div>
    <div style={{ fontSize: 26, color: C.slate, marginTop: 4 }}>na mesec</div>
  </Card>
);
