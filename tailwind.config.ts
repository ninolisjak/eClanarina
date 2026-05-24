import type { Config } from "tailwindcss";

// Brand & accent palettes are driven by CSS variables (--brand-h/s, --accent-h/s)
// so each club can pick its own primary + secondary color in Settings.
// Defaults (neutral slate) live in app/globals.css.
const hslPalette = (h: string, s: string) => ({
  50:  `hsl(var(${h}) var(${s}) 97% / <alpha-value>)`,
  100: `hsl(var(${h}) var(${s}) 94% / <alpha-value>)`,
  200: `hsl(var(${h}) var(${s}) 86% / <alpha-value>)`,
  300: `hsl(var(${h}) var(${s}) 75% / <alpha-value>)`,
  400: `hsl(var(${h}) var(${s}) 60% / <alpha-value>)`,
  500: `hsl(var(${h}) var(${s}) 47% / <alpha-value>)`,
  600: `hsl(var(${h}) var(${s}) 39% / <alpha-value>)`,
  700: `hsl(var(${h}) var(${s}) 31% / <alpha-value>)`,
  800: `hsl(var(${h}) var(${s}) 25% / <alpha-value>)`,
  900: `hsl(var(${h}) var(${s}) 19% / <alpha-value>)`,
  950: `hsl(var(${h}) var(${s}) 12% / <alpha-value>)`,
});

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary club color — buttons, focus rings, active states
        brand:  hslPalette("--brand-h",  "--brand-s"),
        // Secondary club color — gradient companions, accent highlights
        accent: hslPalette("--accent-h", "--accent-s"),
        // Neutral slate — light mode surfaces, text, borders.
        // Keeping the "navy" name for codebase compatibility; the values are
        // now true neutrals so the club's chosen brand color is the only
        // splash of color on a calm canvas.
        navy: {
          50:  "#f8fafc",
          100: "#f1f5f9",
          200: "#e2e8f0",
          300: "#cbd5e1",
          400: "#94a3b8",
          500: "#64748b",
          600: "#475569",
          700: "#334155",
          800: "#1e293b",
          900: "#0f172a",
          950: "#020617",
        },
        // Modern dark slate — dark mode surfaces (Linear/Vercel-style).
        // Indexed so 50 is lightest (text) and 950 is darkest.
        dc: {
          50:  "#f1f5f9",  // text primary
          100: "#cbd5e1",  // text secondary
          200: "#94a3b8",  // text muted
          300: "#64748b",
          400: "#1e293b",  // hover
          500: "#172033",  // card / elevated
          600: "#0f172a",  // main bg
          700: "#0b1226",  // sidebar / topbar
          800: "#080e1f",
          900: "#050816",  // inputs (darkest visible)
          950: "#020308",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "DM Sans", "system-ui", "-apple-system", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      fontSize: {
        base: ["1.0625rem", { lineHeight: "1.6" }],
        lg:   ["1.1875rem", { lineHeight: "1.6" }],
      },
      boxShadow: {
        card:      "0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 5px 0 rgb(0 0 0 / 0.08)",
        "card-dc": "0 2px 12px 0 rgb(0 0 0 / 0.4)",
      },
    },
  },
  plugins: [],
};

export default config;
