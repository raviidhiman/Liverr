/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: "#0f7a4b", dark: "#0b5f3a", bright: "#1dbf73", ink: "#1f1b16" },
        paper: { DEFAULT: "#f7f4ee", card: "#fdfbf7", raised: "#efe9df", line: "#e3dcd0" },
        ink: { DEFAULT: "#1f1b16", soft: "#5e554a", mute: "#7b7266" },
        gray: {
          50: "#faf7f2", 100: "#f0ebe2", 200: "#e3dcd0", 300: "#cfc6b7", 400: "#a79d8f",
          500: "#7b7266", 600: "#62594f", 700: "#4a4239", 800: "#332d26", 900: "#1f1b16",
        },
      },
      fontFamily: {
        sans: ['"Instrument Sans"', "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        serif: ['"Newsreader"', "Georgia", "serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "Menlo", "monospace"],
      },
    },
  },
  plugins: [],
};
