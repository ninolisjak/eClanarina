import { interpolate, useCurrentFrame } from "remotion";
import { Card, Check, FeatureLayout } from "../components";
import { C, useEnter, useIsVertical } from "../theme";

const MAILS = [
  { to: "l•••@gmail.com", subj: "Članarina 10/2026 — UPN QR v prilogi" },
  { to: "a•••@siol.net", subj: "Opomnik: rok plačila je v 3 dneh" },
  { to: "n•••@gmail.com", subj: "Članarina 10/2026 — UPN QR v prilogi" },
  { to: "t•••@outlook.com", subj: "Opomnik: rok plačila je v 3 dneh" },
];

export const Reminders: React.FC = () => (
  <FeatureLayout
    kicker="03 · Samodejni opomniki"
    title={"Opomniki gredo\nven *sami*."}
    body="Vsako jutro ob 7:00 — z UPN QR kodo in položnico v prilogi. Nikoli dvakrat istemu članu."
    visual={<Outbox />}
  />
);

const Outbox: React.FC = () => {
  const frame = useCurrentFrame();
  const vertical = useIsVertical();
  const card = useEnter(6);
  const count = Math.round(
    interpolate(frame, [20, 120], [0, 128], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: (t) => 1 - Math.pow(1 - t, 3),
    })
  );
  return (
    <Card
      style={{
        width: vertical ? 900 : 860,
        padding: 38,
        opacity: card,
        transform: `translateY(${(1 - card) * 60}px)`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 26 }}>
        <div>
          <div style={{ fontSize: 22, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Danes ob 7:00
          </div>
          <div style={{ fontSize: 34, fontWeight: 700, color: C.ink, marginTop: 4 }}>Poslani opomniki</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div
            style={{
              fontSize: 84,
              fontWeight: 700,
              color: C.green,
              lineHeight: 1,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {count}
          </div>
        </div>
      </div>
      <div style={{ display: "grid", gap: 14 }}>
        {MAILS.map((m, i) => (
          <MailRow key={m.to} {...m} delay={22 + i * 14} />
        ))}
      </div>
    </Card>
  );
};

const MailRow: React.FC<{ to: string; subj: string; delay: number }> = ({ to, subj, delay }) => {
  const frame = useCurrentFrame();
  const s = useEnter(delay, 14);
  const sent = frame > delay + 16;
  const flyX = interpolate(frame, [delay + 8, delay + 18], [0, 70], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const flyO = interpolate(frame, [delay + 8, delay + 18], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 20,
        padding: "18px 22px",
        borderRadius: 18,
        background: sent ? C.greenSoft : "#f8fafc",
        border: `1.5px solid ${sent ? C.greenLine : "#f1f5f9"}`,
        opacity: s,
        transform: `translateY(${(1 - s) * 30}px)`,
      }}
    >
      <div style={{ position: "relative", width: 52, height: 52, flex: "none" }}>
        {sent ? (
          <div style={{ width: 52, height: 52, borderRadius: 14, background: C.white, display: "grid", placeItems: "center" }}>
            <Check size={30} />
          </div>
        ) : (
          <Envelope style={{ transform: `translateX(${flyX}px) rotate(${flyX / 6}deg)`, opacity: flyO }} />
        )}
      </div>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ fontSize: 26, fontWeight: 600, color: C.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {subj}
        </div>
        <div style={{ fontSize: 22, color: C.muted, marginTop: 2 }}>{to}</div>
      </div>
      <div style={{ fontSize: 20, fontWeight: 600, color: sent ? C.greenDark : C.muted, whiteSpace: "nowrap" }}>
        {sent ? "Poslano" : "Pošiljam…"}
      </div>
    </div>
  );
};

const Envelope: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <svg width={52} height={52} viewBox="0 0 24 24" fill="none" style={style}>
    <rect x="2.5" y="5" width="19" height="14" rx="2.5" fill={C.white} stroke={C.green} strokeWidth="1.6" />
    <path d="M3.5 6.5l8.5 6.5 8.5-6.5" stroke={C.green} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
