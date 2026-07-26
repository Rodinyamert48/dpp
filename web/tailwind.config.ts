import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        blueprint: {
          bg: "#0A2036",
          panel: "#0F2947",
          panel2: "#123255",
          line: "#1C4B78",
        },
        ink: "#EAF3FF",
        muted: "#7FA8CE",
        cyan: {
          DEFAULT: "#4FC3F7",
          soft: "#8FD9FB",
        },
        amber: {
          DEFAULT: "#F2B84B",
          soft: "#F7D08C",
        },
        danger: "#FF6B6B",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      backgroundImage: {
        "blueprint-grid":
          "linear-gradient(rgba(79,195,247,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(79,195,247,0.08) 1px, transparent 1px)",
      },
      backgroundSize: {
        "grid-lg": "40px 40px",
      },
    },
  },
  plugins: [],
};

export default config;
