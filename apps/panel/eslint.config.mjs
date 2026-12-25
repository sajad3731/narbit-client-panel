import { nextConfig } from "@narbit/eslint-config/next";

export default nextConfig({
  tsconfigRootDir: import.meta.dirname,
  ignores: ["public/**", "playwright-report/**", "test-results/**"],
});
