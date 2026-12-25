import { nextConfig } from "@narbit/eslint-config/next";

export default nextConfig({
  tsconfigRootDir: import.meta.dirname,
  ignores: [".storybook/**", "stories/**", "scripts/**"],
  rules: {
    // Component library — no Next.js pages/app router tree.
    "@next/next/no-html-link-for-pages": "off",
  },
});
