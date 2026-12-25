import type { Config } from "tailwindcss";

const config: Config = {
  // darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "../../libs/uikit/src/**/*.{js,ts,jsx,tsx}",
    // path.join(__dirname, "../../libs/uikit/src/**/*.{js,ts,jsx,tsx}"),
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-vazir)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        "card-md": "0px 65px 80px -40px rgba(0, 0, 0, 0.16)",
      },
    },
  },
};

export default config;
