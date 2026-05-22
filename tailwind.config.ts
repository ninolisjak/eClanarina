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
        // Brand accent — dusty rose #a85070 (3rd swatch)
        brand: {
          50:  "#fdf0f4",
          100: "#fad8e8",
          200: "#f5b0d0",
          300: "#ed88b5",
          400: "#d96098",
          500: "#a85070",  // ← exact swatch
          600: "#8d3a5a",
          700: "#722848",
          800: "#571838",
          900: "#3e0c28",
          950: "#250416",
        },
        // Plum — dark plum #2d1f45 (light mode text & structure)
        navy: {
          50:  "#f5f0fc",
          100: "#e8d8f8",
          200: "#d4b5f0",
          300: "#bc90e5",
          400: "#9f6cd6",
          500: "#8048c4",
          600: "#6530b0",
          700: "#4e1e9a",
          800: "#3a1080",
          900: "#2d0c68",
          950: "#1a0640",
        },
        // Dark plum surfaces — dark mode (purple palette)
        dc: {
          50:  "#f0e8f8",  // text primary  (white with lavender tint)
          100: "#c49cc4",  // text secondary (lavender swatch #1)
          200: "#8b7a8b",  // text muted     (mauve-gray swatch #2)
          300: "#5c4870",
          400: "#4a3860",  // hover
          500: "#3d2b4a",  // card / elevated (medium dark swatch #4)
          600: "#2d2040",  // main content bg
          700: "#1e1428",  // sidebar / topbar (very dark swatch #5)
          800: "#150e20",
          900: "#0f0c18",  // darkest / inputs (near-black swatch #6)
          950: "#080510",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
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
