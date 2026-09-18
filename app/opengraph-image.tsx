import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Klubis — program za upravljanje športnih klubov in članarin";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        background: "#f5f5f0",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        justifyContent: "center",
        padding: "80px 96px",
        fontFamily: "sans-serif",
        position: "relative",
      }}
    >
      {/* Green accent blob */}
      <div
        style={{
          position: "absolute",
          top: -80,
          right: -60,
          width: 500,
          height: 500,
          borderRadius: "50%",
          background: "#dcfce7",
          opacity: 0.5,
          filter: "blur(80px)",
        }}
      />

      {/* Badge */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          background: "#dcfce7",
          border: "1px solid #bbf7d0",
          borderRadius: 100,
          padding: "6px 18px",
          marginBottom: 32,
        }}
      >
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#16a34a" }} />
        <span style={{ fontSize: 18, fontWeight: 700, color: "#15803d", letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Evidenca članov · Članarine · UPN QR
        </span>
      </div>

      {/* Title */}
      <div style={{ fontSize: 80, fontWeight: 800, color: "#111827", lineHeight: 1.05, marginBottom: 28 }}>
        klubis.si
      </div>

      {/* Subtitle */}
      <div style={{ fontSize: 32, color: "#475569", lineHeight: 1.4, marginBottom: 56, maxWidth: 700 }}>
        Program za upravljanje športnih klubov in članarin.
      </div>

      {/* Feature pills */}
      <div style={{ display: "flex", gap: 16 }}>
        {["Evidenca članov", "UPN QR položnice", "Avtomatski opomniki", "19 €/mes"].map((f, i) => (
          <div
            key={i}
            style={{
              background: i === 3 ? "#16a34a" : "white",
              color: i === 3 ? "white" : "#374151",
              border: i === 3 ? "none" : "1.5px solid #e5e7eb",
              borderRadius: 12,
              padding: "10px 22px",
              fontSize: 22,
              fontWeight: i === 3 ? 700 : 500,
            }}
          >
            {f}
          </div>
        ))}
      </div>
    </div>,
    { ...size }
  );
}
