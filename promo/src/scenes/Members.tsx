import { Card, Check, FeatureLayout, Pill } from "../components";
import { C, sans, useEnter, useIsVertical } from "../theme";

const ROWS: { ime: string; sel: string; tip: string; status: "aktiven" | "v_mirovanju" }[] = [
  { ime: "Luka Novak", sel: "U12", tip: "Mesečna", status: "aktiven" },
  { ime: "Ana Horvat", sel: "Članice", tip: "Letna", status: "aktiven" },
  { ime: "Jan Kovačič", sel: "U10", tip: "Mesečna", status: "v_mirovanju" },
  { ime: "Nika Krajnc", sel: "U14", tip: "Mesečna", status: "aktiven" },
  { ime: "Tim Zupan", sel: "Člani", tip: "Letna", status: "aktiven" },
  { ime: "Eva Potočnik", sel: "U12", tip: "Mesečna", status: "aktiven" },
];

export const Members: React.FC = () => (
  <FeatureLayout
    kicker="01 · Evidenca članov"
    title={"Vsi člani\nna *enem* mestu."}
    body="Uvoz iz Excela v enem kliku. Selekcije, vrste članarin in statusi — urejeno."
    visual={<MembersTable />}
  />
);

const MembersTable: React.FC = () => {
  const vertical = useIsVertical();
  const card = useEnter(8);
  const toast = useEnter(70, 12);
  const cols = vertical ? "2.2fr 1fr 1.4fr" : "2.2fr 1fr 1.2fr 1.3fr";
  return (
    <div style={{ position: "relative", width: vertical ? 920 : 960 }}>
      <Card
        style={{
          padding: "34px 38px",
          opacity: card,
          transform: `translateY(${(1 - card) * 60}px)`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div style={{ fontSize: 34, fontWeight: 700, color: C.ink }}>Člani</div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 600,
              color: C.white,
              background: C.green,
              padding: "10px 22px",
              borderRadius: 14,
            }}
          >
            + Dodaj člana
          </div>
        </div>
        <Row cols={cols} header>
          <span>Ime in priimek</span>
          <span>Selekcija</span>
          {!vertical && <span>Članarina</span>}
          <span>Status</span>
        </Row>
        {ROWS.map((r, i) => (
          <AnimatedRow key={r.ime} delay={18 + i * 6} cols={cols}>
            <span style={{ fontWeight: 600, color: C.ink }}>{r.ime}</span>
            <span>{r.sel}</span>
            {!vertical && <span>{r.tip}</span>}
            <span>
              {r.status === "aktiven" ? (
                <Pill tone="green">Aktiven</Pill>
              ) : (
                <Pill tone="amber">V mirovanju</Pill>
              )}
            </span>
          </AnimatedRow>
        ))}
      </Card>

      {/* Excel import toast */}
      <div
        style={{
          position: "absolute",
          right: -30,
          top: -44,
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "18px 26px",
          background: C.white,
          borderRadius: 18,
          border: `1.5px solid ${C.greenLine}`,
          boxShadow: "0 20px 50px -14px rgba(22,163,74,0.35)",
          fontSize: 26,
          fontWeight: 600,
          color: C.ink,
          opacity: toast,
          transform: `scale(${0.6 + toast * 0.4}) rotate(${(1 - toast) * 6}deg)`,
          fontFamily: sans,
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            background: C.greenSoft,
            display: "grid",
            placeItems: "center",
          }}
        >
          <Check />
        </div>
        Uvoženih 124 članov iz Excela
      </div>
    </div>
  );
};

const Row: React.FC<{ cols: string; header?: boolean; children: React.ReactNode }> = ({
  cols,
  header,
  children,
}) => (
  <div
    style={{
      display: "grid",
      gridTemplateColumns: cols,
      alignItems: "center",
      padding: header ? "0 8px 14px" : "16px 8px",
      borderBottom: `1.5px solid ${header ? C.border : "#f1f5f9"}`,
      fontSize: header ? 20 : 26,
      fontWeight: header ? 600 : 400,
      textTransform: header ? "uppercase" : "none",
      letterSpacing: header ? "0.06em" : 0,
      color: header ? C.muted : C.slate,
    }}
  >
    {children}
  </div>
);

const AnimatedRow: React.FC<{ delay: number; cols: string; children: React.ReactNode }> = ({
  delay,
  cols,
  children,
}) => {
  const s = useEnter(delay, 15);
  return (
    <div style={{ opacity: s, transform: `translateX(${(1 - s) * 40}px)` }}>
      <Row cols={cols}>{children}</Row>
    </div>
  );
};
