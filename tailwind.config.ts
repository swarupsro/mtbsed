import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          red: "#d71920",
          redDark: "#a70f16",
          ink: "#14171f",
          charcoal: "#20242d",
          line: "#e7e8ee",
          mist: "#f6f7f9"
        }
      },
      boxShadow: {
        panel: "0 18px 60px rgba(20, 23, 31, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
