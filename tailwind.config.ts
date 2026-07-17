import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0A0A0F",
        surface: "rgba(255,255,255,0.04)",
        border: "rgba(255,255,255,0.08)",
        ink: "#F4F4F5",
        muted: "#71717A",
        accent: "#E11D48",
        doctor: "#10B981",
        police: "#3B82F6",
        villager: "#F59E0B",
        god: "#8B5CF6",
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        sans: ["var(--font-sans)", "sans-serif"],
      },
      borderRadius: {
        card: "16px",
      },
      boxShadow: {
        glow: "0 0 40px rgba(225,29,72,0.15)",
      },
      keyframes: {
        drift: {
          "0%, 100%": { transform: "translate(-5%, -5%)" },
          "50%": { transform: "translate(5%, 5%)" },
        },
        breathe: {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.03)" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%": { transform: "translateX(-8px)" },
          "40%": { transform: "translateX(8px)" },
          "60%": { transform: "translateX(-6px)" },
          "80%": { transform: "translateX(6px)" },
        },
      },
      animation: {
        drift: "drift 40s ease-in-out infinite",
        breathe: "breathe 3s ease-in-out infinite",
        shake: "shake 0.4s ease-in-out",
      },
    },
  },
  plugins: [],
};

export default config;
