import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand accent — vibrant green
        brand: {
          50:  "#f0fdf4",
          100: "#dcfce7",
          200: "#bbf7d0",
          300: "#86efac",
          400: "#4ade80",
          500: "#22c55e",
          600: "#16a34a",
          700: "#15803d",
          800: "#166534",
          900: "#14532d",
          950: "#052e16",
        },
        // Dark forest green — light mode text & structure
        navy: {
          50:  "#f0faf2",
          100: "#d8f0de",
          200: "#b0e0bc",
          300: "#7dc898",
          400: "#4aad72",
          500: "#2d9155",
          600: "#1e7540",
          700: "#165c30",
          800: "#104822",
          900: "#0b3318",
          950: "#061f0e",
        },
        // Dark green surfaces — dark mode
        dc: {
          50:  "#e8f5e8",  // text primary  (white with green tint)
          100: "#a8c8a8",  // text secondary (muted green)
          200: "#6b8b6b",  // text muted
          300: "#3d5c3d",
          400: "#2a4030",  // hover
          500: "#1e3025",  // card / elevated
          600: "#17261c",  // main content bg
          700: "#111c15",  // sidebar / topbar
          800: "#0c1410",
          900: "#080d09",  // darkest / inputs
          950: "#040705",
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
