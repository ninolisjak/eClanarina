import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Check, Headline, Wordmark } from "../components";
import { C, sans, useEnter, useIsVertical } from "../theme";

const TRUST = ["GDPR skladno", "Podatki v EU", "Vse slovenske banke"];

export const Cta: React.FC = () => {
  const vertical = useIsVertical();
  const frame = useCurrentFrame();
  const logo = useEnter(0, 12);
  const button = useEnter(30, 10);
  // Gentle pulse on the button so the last frames are not static.
  const pulse = 1 + Math.sin(Math.max(0, frame - 50) / 8) * 0.02;
  const glow = interpolate(Math.sin(frame / 8), [-1, 1], [0.25, 0.5]);
  return (
    <AbsoluteFill
      style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", padding: 80, fontFamily: sans }}
    >
      <Wordmark
        height={vertical ? 140 : 120}
        style={{ opacity: logo, transform: `scale(${0.8 + logo * 0.2})`, marginBottom: 70 }}
      />
      <Headline
        text={vertical ? "Prvi mesec\n*brezplačno*." : "Prvi mesec *brezplačno*."}
        size={vertical ? 120 : 124}
        align="center"
        delay={10}
      />
      <div
        style={{
          marginTop: 60,
          padding: "30px 70px",
          borderRadius: 26,
          background: C.green,
          color: C.white,
          fontSize: 54,
          fontWeight: 700,
          letterSpacing: "0.01em",
          boxShadow: `0 24px 60px -12px rgba(22,163,74,${glow})`,
          opacity: button,
          transform: `scale(${(0.7 + button * 0.3) * pulse})`,
        }}
      >
        klubis.si
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: vertical ? "column" : "row",
          alignItems: "center",
          gap: vertical ? 18 : 44,
          marginTop: 64,
        }}
      >
        {TRUST.map((t, i) => (
          <TrustItem key={t} delay={46 + i * 6}>
            {t}
          </TrustItem>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const TrustItem: React.FC<{ delay: number; children: string }> = ({ delay, children }) => {
  const s = useEnter(delay);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        fontSize: 30,
        fontWeight: 500,
        color: C.slate,
        opacity: s,
        transform: `translateY(${(1 - s) * 16}px)`,
      }}
    >
      <Check size={30} />
      {children}
    </div>
  );
};
