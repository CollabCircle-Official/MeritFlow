import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#F4F6FB",
        card: "#FFFFFF",
        line: "#DDE2EC",
        azure: "#4056A1",
        emerald: "#5B7C9D",
        ink: "#172033",
        lavender: "#8A6FB0",
      },
    },
  },
  plugins: [],
} satisfies Config;
