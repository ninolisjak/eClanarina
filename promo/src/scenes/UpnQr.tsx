import QRCode from "qrcode";
import { interpolate, useCurrentFrame } from "remotion";
import { Card, Check, FeatureLayout } from "../components";
import { C, eur, sans, useEnter, useIsVertical } from "../theme";

// A real, scannable code pointing at the site — anyone who scans the promo lands on klubis.si.
const QR = QRCode.create("https://klubis.si", { errorCorrectionLevel: "M" });

export const UpnQr: React.FC = () => (
  <FeatureLayout
    kicker="02 · UPN QR plačila"
    title={"Plačilo v\n*petih* sekundah."}
    body="Vsak račun dobi svojo UPN QR kodo. Član jo skenira z mobilno banko — brez prepisovanja IBAN-a."
    visual={<PaymentSlip />}
  />
);

const PaymentSlip: React.FC = () => {
  const vertical = useIsVertical();
  const card = useEnter(6);
  const paid = useEnter(112, 11);
  return (
    <div style={{ position: "relative" }}>
      <Card
        style={{
          width: vertical ? 860 : 720,
          padding: 40,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          opacity: card,
          transform: `translateY(${(1 - card) * 60}px)`,
        }}
      >
        <div style={{ fontSize: 24, color: C.muted, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>
          Članarina 10/2026 · Luka Novak
        </div>
        <div style={{ fontSize: 76, fontWeight: 700, color: C.ink, margin: "8px 0 26px" }}>
          {eur(45, 2)}
        </div>
        <QrMatrix size={vertical ? 420 : 360} />
        <div style={{ width: "100%", marginTop: 30, display: "grid", gap: 12 }}>
          <Field label="IBAN" value="SI56 1910 0000 0123 438" />
          <Field label="Sklic" value="SI00 1042" />
          <Field label="Rok plačila" value="15. 10. 2026" />
        </div>
      </Card>

      <div
        style={{
          position: "absolute",
          right: -40,
          top: -36,
          fontFamily: sans,
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "16px 28px",
          borderRadius: 999,
          background: C.green,
          color: C.white,
          fontSize: 30,
          fontWeight: 700,
          boxShadow: "0 18px 40px -10px rgba(22,163,74,0.55)",
          opacity: paid,
          transform: `scale(${0.4 + paid * 0.6})`,
        }}
      >
        <Check color={C.white} size={32} />
        Plačano
      </div>
    </div>
  );
};

const Field: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      padding: "14px 20px",
      background: "#f8fafc",
      borderRadius: 14,
      fontSize: 26,
    }}
  >
    <span style={{ color: C.muted }}>{label}</span>
    <span style={{ color: C.ink, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{value}</span>
  </div>
);

const QrMatrix: React.FC<{ size: number }> = ({ size }) => {
  const frame = useCurrentFrame();
  const n = QR.modules.size;
  const quiet = 2;
  const cell = size / (n + quiet * 2);
  // Diagonal sweep: modules appear from top-left to bottom-right between frames 20 and 55.
  const sweep = interpolate(frame, [20, 55], [0, 2 * n], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Scan line runs over the code once it is fully drawn, like a phone camera.
  const scan = interpolate(frame, [70, 108], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scanVisible = frame >= 70 && frame <= 110;

  const rects: React.ReactNode[] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!QR.modules.get(x, y)) continue;
      const t = Math.min(1, Math.max(0, sweep - (x + y)));
      if (t <= 0) continue;
      const s = cell * (0.4 + 0.6 * t);
      rects.push(
        <rect
          key={`${x}-${y}`}
          x={(x + quiet) * cell + (cell - s) / 2}
          y={(y + quiet) * cell + (cell - s) / 2}
          width={s + 0.5}
          height={s + 0.5}
          fill={C.ink}
          opacity={t}
        />
      );
    }
  }
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ display: "block", background: C.white }}>
        {rects}
      </svg>
      {scanVisible && (
        <div
          style={{
            position: "absolute",
            left: -12,
            right: -12,
            top: scan * size,
            height: 6,
            borderRadius: 3,
            background: C.green,
            boxShadow: `0 0 26px 6px rgba(22,163,74,0.5)`,
          }}
        />
      )}
      {/* Camera viewfinder corners */}
      {[
        { left: -18, top: -18, b: "borderLeft", c: "borderTop" },
        { right: -18, top: -18, b: "borderRight", c: "borderTop" },
        { left: -18, bottom: -18, b: "borderLeft", c: "borderBottom" },
        { right: -18, bottom: -18, b: "borderRight", c: "borderBottom" },
      ].map(({ b, c, ...pos }, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: 48,
            height: 48,
            [b]: `5px solid ${C.green}`,
            [c]: `5px solid ${C.green}`,
            borderRadius: 6,
            opacity: scanVisible ? 1 : 0,
            ...pos,
          }}
        />
      ))}
    </div>
  );
};
