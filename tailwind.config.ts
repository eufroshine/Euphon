import type { Config } from "tailwindcss";

const c = (v: string) => `rgb(var(--c-${v}) / <alpha-value>)`;

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: c("obsidian"),
        graphite: c("graphite"),
        elev: c("elev"),
        forest: c("forest"),
        pine: c("pine"),
        sage: c("sage"),
        stone: c("stone"),
        warmgray: c("warm"),
        ivory: c("ivory"),
        // alias untuk komponen lama (Button, Input, halaman login)
        base: c("obsidian"),
        surface: c("graphite"),
        raised: c("elev"),
        muted: c("warm"),
        line: "var(--border-hairline)",
        accent: { DEFAULT: c("ivory") },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;