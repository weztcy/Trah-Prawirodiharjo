import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./features/**/*.{ts,tsx}"],
  theme: { extend: { colors: { forest: "#173D32", emerald: "#102C24", ivory: "#FAF8F3", cream: "#F0EBE2", gold: "#B89B63", sage: "#A8B8A4" }, fontFamily: { serif: ["Georgia", "serif"], sans: ["DM Sans", "sans-serif"] } } },
  plugins: [],
};

export default config;

