import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        dzrt: {
          950: "#082c20",
          900: "#0d3b2b",
          800: "#14543d",
          100: "#e8f2ec"
        }
      }
    }
  },
  plugins: []
};

export default config;
