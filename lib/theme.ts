// Hex → HSL helpers used to drive the brand/accent CSS variables that
// power the per-club theme. Defaults to neutral slate when no color is set.

export const NEUTRAL_H = "220";
export const NEUTRAL_S = "14%";

const HEX_RE = /^#?([0-9a-f]{6})$/i;

export interface Hs {
  h: string; // unitless number, e.g. "142"
  s: string; // percentage, e.g. "71%"
}

export function hexToHs(hex: string | null | undefined): Hs | null {
  if (!hex) return null;
  const m = HEX_RE.exec(hex.trim());
  if (!m) return null;

  const int = parseInt(m[1], 16);
  const r = ((int >> 16) & 0xff) / 255;
  const g = ((int >> 8) & 0xff) / 255;
  const b = (int & 0xff) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;

  let h = 0;
  let s = 0;
  if (d !== 0) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)); break;
      case g: h = ((b - r) / d + 2); break;
      case b: h = ((r - g) / d + 4); break;
    }
    h *= 60;
  }

  return {
    h: Math.round(h).toString(),
    s: `${Math.round(s * 100)}%`,
  };
}

export function clubThemeCss(primaryHex?: string | null, secondaryHex?: string | null): string {
  const p = hexToHs(primaryHex);
  const a = hexToHs(secondaryHex) ?? p; // fall back to primary so the gradient still looks intentional
  if (!p && !a) return ""; // neither set — defaults from :root apply
  const vars: string[] = [];
  if (p) {
    vars.push(`--brand-h:${p.h}`);
    vars.push(`--brand-s:${p.s}`);
  }
  if (a) {
    vars.push(`--accent-h:${a.h}`);
    vars.push(`--accent-s:${a.s}`);
  }
  return `:root{${vars.join(";")}}`;
}
