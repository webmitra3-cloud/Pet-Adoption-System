/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#dd6b3d",
        secondary: "#5d7c68",
        accent: "#f3b648",
        surface: "#fff8f1",
        ink: "#1f2937",
        muted: "#6b7280",
        card: "#fffdf9",
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "sans-serif"],
      },
      boxShadow: {
        card: "0 18px 45px rgba(132, 92, 56, 0.12)",
      },
      borderRadius: {
        xl2: "1.5rem",
      },
    },
  },
  plugins: [],
};
