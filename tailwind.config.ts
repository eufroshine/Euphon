import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        base: "#09090e",
        surface: "#12121a",
        raised: "#1b1b26",
        line: "#262634",
        muted: "#8c8ca1",
        accent: { DEFAULT: "#8b7cff", soft: "#8b7cff22" },
      },
      fontFamily: { sans: ["var(--font-sora)", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
export default config;
