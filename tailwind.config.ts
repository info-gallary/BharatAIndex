import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Dark-blue surfaces (navy)
        ink: {
          DEFAULT: "#0a1020",
          soft: "#0f1a30",
          card: "#13203a",
          line: "#26324e",
        },
        // Primary accent = sky blue (token name kept to avoid churn)
        saffron: {
          DEFAULT: "#38bdf8",
          soft: "#7dd3fc",
        },
        bharat: {
          green: "#34d399", // success only
          blue: "#0ea5e9",
          chakra: "#38bdf8",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(56,189,248,0.18), 0 8px 40px -12px rgba(56,189,248,0.30)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.4s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
