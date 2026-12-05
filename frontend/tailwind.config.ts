import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#F7F8FA",
        card: "#FFFFFF",
        line: "#E2E8F0",
        azure: "#2563EB",
        emerald: "#16A34A",
        ink: "#0B0F14",
        lavender: "#475569",
      },
    },
  },
  plugins: [],
} satisfies Config;
