import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import {
  commonIgnores,
  nextStrictRules,
  strictConfigs,
  typedConfigs,
} from "./shared.mjs";

/**
 * ESLint config for Next.js apps and React packages.
 * @param {{ tsconfigRootDir?: string, ignores?: string[], rules?: import("eslint").Linter.RulesRecord }} [options]
 *   Pass `tsconfigRootDir: import.meta.dirname` to enable type-aware rules.
 */
export function nextConfig({ tsconfigRootDir, ignores = [], rules = {} } = {}) {
  return defineConfig([
    ...nextVitals,
    ...nextTs,
    {
      files: ["**/*.{js,cjs,mjs}"],
      rules: {
        "@typescript-eslint/no-require-imports": "off",
      },
    },
    ...strictConfigs,
    ...(tsconfigRootDir ? typedConfigs(tsconfigRootDir) : []),
    { rules: nextStrictRules },
    { rules },
    prettier,
    globalIgnores([...commonIgnores, ...ignores]),
  ]);
}
