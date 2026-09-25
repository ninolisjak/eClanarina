import { interpolate, useCurrentFrame } from "remotion";
import { Card, FeatureLayout } from "../components";
import { C, eur, useEnter, useIsVertical } from "../theme";

// Paid share per month, Apr–Oct.
const MONTHS = [
  { m: "APR", v: 0.72 },
  { m: "MAJ", v: 0.8 },
  { m: "JUN", v: 0.76 },
  { m: "JUL", v: 0.85 },
  { m: "AVG", v: 0.83 },
  { m: "SEP", v: 0.9 },
  { m: "OKT", v: 0.94 },
];

export const Dashboard: React.FC = () => (
  <FeatureLayout
    kicker="04 · Pregled plačil"
    title={"Takoj veste,\nkdo je *plačal*."}
    body="Uvozite bančni izpisek in klubis sam poveže nakazila z računi. Vi samo potrdite."
    visual={<DashboardMock />}
  />
);

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

const useCount = (to: number, start: number, len = 60) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [start, start + len], [0, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
};

const DashboardMock: React.FC = () => {
  const vertical = useIsVertical();
  const paid = useCount(4280, 18);
  const open = useCount(620, 24);
  const members = useCount(124, 30);
  return (
    <div style={{ width: vertical ? 920 : 900, display: "grid", gap: 22 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 22 }}>
        <Kpi label="Plačano" value={eur(Math.round(paid))} tone={C.green} delay={6} />
        <Kpi label="Odprto" value={eur(Math.round(open))} tone={C.amber} delay={12} />
        <Kpi label="Aktivni člani" value={String(Math.round(members))} tone={C.ink} delay={18} />
      </div>
      <Chart />
    </div>
  );
};

const Kpi: React.FC<{ label: string; value: string; tone: string; delay: number }> = ({
  label,
  value,
  tone,
  delay,
}) => {
  const s = useEnter(delay);
  return (
    <Card
      style={{
        padding: "28px 30px",
        opacity: s,
        transform: `translateY(${(1 - s) * 40}px)`,
      }}
    >
      <div style={{ fontSize: 22, fontWeight: 600, color: C.muted, textTransform: "uppercase", letterSpacing: "0.06em" }}>
        {label}
      </div>
      <div
        style={{
          fontSize: 54,
          fontWeight: 700,
          color: tone,
          marginTop: 8,
          fontVariantNumeric: "tabular-nums",
          whiteSpace: "nowrap",
        }}
      >
        {value}
      </div>
    </Card>
  );
};

const Chart: React.FC = () => {
  const frame = useCurrentFrame();
  const s = useEnter(24);
  const H = 300;
  return (
    <Card
      style={{
        padding: "30px 34px 24px",
        opacity: s,
        transform: `translateY(${(1 - s) * 40}px)`,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 22 }}>
        <div style={{ fontSize: 28, fontWeight: 700, color: C.ink }}>Delež plačanih članarin</div>
        <div style={{ fontSize: 26, fontWeight: 700, color: C.green }}>94 %</div>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 22, height: H }}>
        {MONTHS.map((d, i) => {
          const grow = interpolate(frame, [34 + i * 5, 64 + i * 5], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: ease,
          });
          const last = i === MONTHS.length - 1;
          return (
            <div key={d.m} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: "100%",
                  height: (H - 44) * d.v * grow,
                  borderRadius: 10,
                  background: last ? C.green : C.greenLine,
                }}
              />
              <div style={{ fontSize: 20, fontWeight: 600, color: last ? C.greenDark : C.muted }}>{d.m}</div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
