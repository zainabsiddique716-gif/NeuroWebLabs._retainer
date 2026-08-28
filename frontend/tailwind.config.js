/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#20261F",
        paper: "#EFE9DC",
        moss: "#2F4B3C",
        clay: "#8A5A34",
        sand: "#DCD3BE",
        gold: "#B98A2E",
      },
      fontFamily: {
        display: ["'Fraunces'", "serif"],
        body: ["'Inter'", "sans-serif"],
      },
    },
  },
  plugins: [],
};
