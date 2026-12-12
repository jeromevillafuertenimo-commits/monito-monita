import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "#070709",
        onyx: "#111115",
        onyx2: "#16161c",
        champagne: "#D4AF37",
        brass: "#AA8220",
        luminous: "#F5E0A3",
        ivory: "#F4F1EA",
        pewter: "#9A958C",
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        serifAlt: ["var(--font-serif-alt)", "serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      letterSpacing: {
        lux: "0.18em",
        lux2: "0.28em",
        wide2: "0.12em",
      },
      boxShadow: {
        halo: "0 0 60px -12px rgba(212,175,55,0.35)",
        card: "0 24px 60px -24px rgba(0,0,0,0.85)",
      },
      keyframes: {
        shimmer: {
          "0%": { transform: "translateX(-120%)" },
          "100%": { transform: "translateX(220%)" },
        },
        dialSpin: {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
        dialSpinRev: {
          from: { transform: "rotate(360deg)" },
          to: { transform: "rotate(0deg)" },
        },
        cueDrop: {
          "0%,100%": { transform: "translateY(0)", opacity: "0.9" },
          "50%": { transform: "translateY(7px)", opacity: "0.4" },
        },
      },
      animation: {
        shimmer: "shimmer 4.5s cubic-bezier(0.6,0,0.3,1) infinite",
        dialSpin: "dialSpin 46s linear infinite",
        dialSpinRev: "dialSpinRev 70s linear infinite",
        cueDrop: "cueDrop 1.8s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
