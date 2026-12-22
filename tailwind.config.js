/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        zyphor: {
          background: "#090b0e",
          surface: "#11151a",
          card: "#171d24",
          border: "#252d36",
          cyan: "#22d3ee",
          muted: "#8996a5"
        }
      },
      boxShadow: {
        glow: "0 0 25px rgba(34, 211, 238, 0.12)"
      }
    }
  },
  plugins: []
};
