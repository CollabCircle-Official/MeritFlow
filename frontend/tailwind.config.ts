import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#0B0F14",
        card: "#111827",
        line: "#273449",
        azure: "#2563EB",
        emerald: "#16A34A",
        ink: "#E5E7EB",
        lavender: "#475569",
      },
    },
  },
  plugins: [],
} satisfies Config;
