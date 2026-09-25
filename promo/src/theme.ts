import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as loadSans } from "@remotion/google-fonts/DMSans";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";

// latin-ext is what carries č/š/ž — without it every Slovenian headline breaks.
const subsets = ["latin", "latin-ext"] as ("latin" | "latin-ext")[];
export const serif = loadSerif("normal", { subsets }).fontFamily;
loadSerif("italic", { subsets });
export const sans = loadSans("normal", {
  weights: ["400", "500", "600", "700"],
  subsets,
}).fontFamily;

// Same palette as the landing page (components/landing/*).
export const C = {
  cream: "#f5f5f0",
  white: "#ffffff",
  ink: "#111827",
  slate: "#475569",
  muted: "#94a3b8",
  border: "#e2e8f0",
  green: "#16a34a",
  greenDark: "#15803d",
  greenDeep: "#14532d",
  greenSoft: "#f0fdf4",
  greenLine: "#bbf7d0",
  amber: "#d97706",
  amberSoft: "#fffbeb",
  red: "#dc2626",
};

/** Spring that starts at `delay` frames into the current Sequence. */
export const useEnter = (delay = 0, damping = 16) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, mass: 0.7 } });
};

export const useIsVertical = () => {
  const { width, height } = useVideoConfig();
  return height > width;
};

/** Slovenian money format: 4.280 € / 45,00 € */
export const eur = (n: number, decimals = 0) => {
  const [int, dec] = n.toFixed(decimals).split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${grouped}${dec ? "," + dec : ""} €`;
};
