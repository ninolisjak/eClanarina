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
        // Primary brand — #1479FF
        brand: {
          50:  "#e8f0ff",
          100: "#cfe3ff",
          200: "#a3c5ff",
          300: "#6ea3ff",
          400: "#3d83ff",
          500: "#1479ff",
          600: "#0062e0",
          700: "#004cba",
          800: "#003d96",
          900: "#003280",
          950: "#001c4d",
        },
        // Dark navy — #193B68 (text & structure in light mode)
        navy: {
          50:  "#f0f5ff",
          100: "#dce8fa",
          200: "#b9d1f5",
          300: "#8bb1ec",
          400: "#5b8de0",
          500: "#366dcf",
          600: "#2554b8",
          700: "#1e4499",
          800: "#1c3a7e",
          900: "#193b68",
          950: "#0f2244",
        },
        // Discord dark surfaces
        dc: {
          50:  "#f2f3f5",  // text primary
          100: "#b5bac1",  // text secondary
          200: "#80848e",  // text muted
          300: "#4e5058",
          400: "#404249",  // hover
          500: "#383a40",  // card / elevated
          600: "#313338",  // main content bg
          700: "#2b2d31",  // sidebar / topbar
          800: "#232428",
          900: "#1e1f22",  // darkest / inputs
          950: "#17181c",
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
        card:      "0 1px 2px 0 rgb(0 0 0 / 0.05), 0 1px 4px 0 rgb(0 0 0 / 0.08)",
        "card-dc": "0 2px 8px 0 rgb(0 0 0 / 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
