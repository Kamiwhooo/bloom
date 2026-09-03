import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#FBF6F4",
        surface: "#FFFFFF",
        primary: "#C97B84",
        "primary-dark": "#A85F69",
        muted: "#E8CFC9",
        ink: "#3A2E2E",
        "ink-soft": "#8A7570",
        sage: "#A8B89C",
        "sage-dark": "#87977C",
        line: "#F0E2DE",
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        sans: ["var(--font-sans)", "sans-serif"],
      },
      borderRadius: {
        card: "20px",
      },
    },
  },
  plugins: [],
};
export default config;
