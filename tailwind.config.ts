import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // GPL Dark Luxury palette
        obsidian: {
          950: "#07070a",
          900: "#0c0c11",
          800: "#141419",
          700: "#1c1c24",
          600: "#2a2a34",
        },
        gold: {
          400: "#f5d485",
          500: "#e8b84b",
          600: "#c9962e",
          700: "#a3781f",
        },
        crimson: {
          400: "#ef5a6f",
          500: "#d81e3f",
          600: "#a8172f",
        },
        ivory: "#f4f1ea",
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      backgroundImage: {
        "gpl-radial":
          "radial-gradient(circle at 50% 0%, rgba(232,184,75,0.12), transparent 60%)",
        "gpl-vignette":
          "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.6) 100%)",
      },
      boxShadow: {
        gold: "0 0 40px -10px rgba(232,184,75,0.35)",
        crimson: "0 0 40px -10px rgba(216,30,63,0.35)",
        glass: "0 8px 32px 0 rgba(0,0,0,0.45)",
      },
      backdropBlur: {
        xs: "2px",
      },
      keyframes: {
        "pulse-gold": {
          "0%,100%": { opacity: "1" },
          "50%": { opacity: "0.55" },
        },
        "count-flash": {
          "0%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.08)" },
          "100%": { transform: "scale(1)" },
        },
      },
      animation: {
        "pulse-gold": "pulse-gold 1.6s ease-in-out infinite",
        "count-flash": "count-flash 0.3s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
