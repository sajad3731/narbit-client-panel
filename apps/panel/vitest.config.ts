import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const libs = path.resolve(dirname, "../../libs");

/**
 * Unit tests for panel logic and components (jsdom). End-to-end flows stay in
 * Playwright (`e2e/`). Aliases mirror tsconfig.json `paths`.
 */
export default defineConfig({
  resolve: {
    alias: [
      { find: "@/lib/utils", replacement: `${libs}/uikit/src/lib/utils` },
      { find: /^@narbit\/uikit$/, replacement: `${libs}/uikit/src/index.ts` },
      { find: /^@narbit\/uikit\/(.*)$/, replacement: `${libs}/uikit/src/$1` },
      { find: /^@narbit\/data$/, replacement: `${libs}/data/src/index.ts` },
      { find: /^@narbit\/data\/(.*)$/, replacement: `${libs}/data/src/$1` },
      { find: /^@narbit\/utils$/, replacement: `${libs}/utils/src` },
      { find: /^@\/(.*)$/, replacement: `${dirname}/$1` },
    ],
  },
  esbuild: { jsx: "automatic" },
  test: {
    environment: "jsdom",
    include: ["**/*.test.{ts,tsx}"],
    exclude: ["node_modules/**", "e2e/**", ".next/**"],
    setupFiles: ["./vitest.setup.ts"],
  },
});
