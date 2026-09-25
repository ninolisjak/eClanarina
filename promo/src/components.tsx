import React from "react";
import {
  Img,
  staticFile,
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { C, sans, serif, useEnter, useIsVertical } from "./theme";

/** Cream canvas with a slowly drifting green glow, as on the landing hero. */
export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const x = width * 0.72 + Math.sin(frame / 90) * 120;
  const y = height * 0.18 + Math.cos(frame / 110) * 80;
  return (
    <AbsoluteFill style={{ background: C.cream, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: x - 450,
          top: y - 450,
          width: 900,
          height: 900,
          borderRadius: "50%",
          background: "#dcfce7",
          filter: "blur(140px)",
          opacity: 0.8,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: width * 0.1 - Math.sin(frame / 120) * 100 - 350,
          top: height * 0.85 - 350,
          width: 700,
          height: 700,
          borderRadius: "50%",
          background: "#ecfccb",
          filter: "blur(160px)",
          opacity: 0.5,
        }}
      />
    </AbsoluteFill>
  );
};

/** Fades + lifts a scene in and out so hard cuts never happen. */
export const SceneFade: React.FC<{
  duration: number;
  children: React.ReactNode;
  fadeIn?: number;
  fadeOut?: number;
}> = ({ duration, children, fadeIn = 12, fadeOut = 12 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [0, fadeIn, duration - fadeOut, duration],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const y = interpolate(frame, [duration - fadeOut, duration], [0, -30], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ opacity, transform: `translateY(${y}px)` }}>
      {children}
    </AbsoluteFill>
  );
};

/** Small green uppercase label, e.g. "01 · Evidenca članov". */
export const Kicker: React.FC<{ children: React.ReactNode; delay?: number }> = ({
  children,
  delay = 0,
}) => {
  const s = useEnter(delay);
  return (
    <div
      style={{
        fontFamily: sans,
        fontWeight: 700,
        fontSize: 26,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        color: C.green,
        opacity: s,
        transform: `translateX(${(1 - s) * -30}px)`,
        marginBottom: 22,
      }}
    >
      {children}
    </div>
  );
};

/** Headline where each word springs up in turn. Wrap a word in *…* for italics. */
export const Headline: React.FC<{
  text: string;
  size?: number;
  delay?: number;
  color?: string;
  align?: "left" | "center";
}> = ({ text, size = 96, delay = 4, color = C.ink, align = "left" }) => {
  const lines = text.split("\n");
  let i = 0;
  return (
    <div
      style={{
        fontFamily: serif,
        fontSize: size,
        lineHeight: 1.06,
        color,
        textAlign: align,
        letterSpacing: "-0.01em",
      }}
    >
      {lines.map((line, li) => (
        <div key={li}>
          {line.split(" ").map((word, wi) => {
            const idx = i++;
            const italic = word.startsWith("*");
            const clean = word.replace(/\*/g, "");
            return (
              <Word key={wi} delay={delay + idx * 3} italic={italic}>
                {clean}
              </Word>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const Word: React.FC<{ delay: number; italic: boolean; children: string }> = ({
  delay,
  italic,
  children,
}) => {
  const s = useEnter(delay, 14);
  return (
    <span
      style={{
        display: "inline-block",
        marginRight: "0.24em",
        fontStyle: italic ? "italic" : "normal",
        color: italic ? C.green : undefined,
        opacity: s,
        transform: `translateY(${(1 - s) * 40}px)`,
      }}
    >
      {children}
    </span>
  );
};

export const Body: React.FC<{
  children: React.ReactNode;
  delay?: number;
  align?: "left" | "center";
  maxWidth?: number;
}> = ({ children, delay = 14, align = "left", maxWidth = 640 }) => {
  const s = useEnter(delay);
  return (
    <p
      style={{
        fontFamily: sans,
        fontSize: 34,
        lineHeight: 1.5,
        color: C.slate,
        margin: "30px 0 0",
        maxWidth,
        textAlign: align,
        opacity: s,
        transform: `translateY(${(1 - s) * 20}px)`,
      }}
    >
      {children}
    </p>
  );
};

/**
 * Text on one side, product visual on the other. In the vertical cut the
 * text sits on top and the visual below, so one scene serves both formats.
 */
export const FeatureLayout: React.FC<{
  kicker: string;
  title: string;
  body: React.ReactNode;
  visual: React.ReactNode;
}> = ({ kicker, title, body, visual }) => {
  const vertical = useIsVertical();
  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: vertical ? "column" : "row",
        alignItems: "center",
        justifyContent: "center",
        padding: vertical ? "150px 80px" : "0 130px",
        gap: vertical ? 70 : 90,
      }}
    >
      <div style={{ flex: vertical ? "none" : "0 0 640px", width: vertical ? "100%" : undefined }}>
        <Kicker>{kicker}</Kicker>
        <Headline text={title} size={vertical ? 100 : 92} />
        <Body maxWidth={vertical ? 920 : 640}>{body}</Body>
      </div>
      <div
        style={{
          flex: vertical ? "none" : 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          width: vertical ? "100%" : undefined,
        }}
      >
        {visual}
      </div>
    </AbsoluteFill>
  );
};

export const Card: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ children, style }) => (
  <div
    style={{
      background: C.white,
      borderRadius: 28,
      border: `1.5px solid ${C.border}`,
      boxShadow: "0 30px 80px -20px rgba(15,23,42,0.18), 0 4px 14px rgba(15,23,42,0.05)",
      fontFamily: sans,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Pill: React.FC<{
  tone: "green" | "amber" | "slate" | "red";
  children: React.ReactNode;
}> = ({ tone, children }) => {
  const tones = {
    green: { bg: C.greenSoft, fg: C.greenDark, bd: C.greenLine },
    amber: { bg: C.amberSoft, fg: C.amber, bd: "#fde68a" },
    slate: { bg: "#f1f5f9", fg: C.slate, bd: C.border },
    red: { bg: "#fef2f2", fg: C.red, bd: "#fecaca" },
  }[tone];
  return (
    <span
      style={{
        display: "inline-block",
        padding: "6px 16px",
        borderRadius: 999,
        fontSize: 22,
        fontWeight: 600,
        background: tones.bg,
        color: tones.fg,
        border: `1.5px solid ${tones.bd}`,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
};

export const Check: React.FC<{ size?: number; color?: string }> = ({
  size = 28,
  color = C.green,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M5 12.5l4.5 4.5L19 7.5"
      stroke={color}
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * The wordmark PNG (930×452) has wide transparent padding; this crops it to
 * the visible logo so `height` means the height of the actual mark.
 */
export const Wordmark: React.FC<{ height: number; style?: React.CSSProperties }> = ({
  height,
  style,
}) => {
  const box = { x: 115, y: 145, w: 695, h: 185 };
  const k = height / box.h;
  return (
    <div style={{ width: box.w * k, height, overflow: "hidden", position: "relative", ...style }}>
      <Img
        src={staticFile("wordmark.png")}
        style={{
          position: "absolute",
          width: 930 * k,
          height: 452 * k,
          left: -box.x * k,
          top: -box.y * k,
          maxWidth: "none",
        }}
      />
    </div>
  );
};
