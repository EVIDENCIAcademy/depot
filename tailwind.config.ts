import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["Nunito", "ui-sans-serif", "system-ui", "sans-serif"] },
      colors: {
        nuit: { DEFAULT: "#0B1F3A", 700: "#14305A" },
        gauloise: { DEFAULT: "#2E5D9F", 600: "#264F88", 50: "#EAF1FA" },
        ciel: { DEFAULT: "#87CEEB", 100: "#E3F4FB", 50: "#F3FAFD" },
      },
    },
  },
  plugins: [],
} satisfies Config;
