import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import prettier from "eslint-config-prettier/flat";
import globals from "globals";
import tseslint from "typescript-eslint";
import {
  baseStrictConfig,
  commonIgnores,
  strictConfigs,
  typedConfigs,
} from "./shared.mjs";

/**
 * ESLint config for framework-agnostic TypeScript packages.
 * @param {{ tsconfigRootDir?: string, ignores?: string[], rules?: import("eslint").Linter.RulesRecord }} [options]
 *   Pass `tsconfigRootDir: import.meta.dirname` to enable type-aware rules.
 */
export function baseConfig({ tsconfigRootDir, ignores = [], rules = {} } = {}) {
  return defineConfig([
    js.configs.recommended,
    ...tseslint.configs.recommended,
    {
      languageOptions: {
        globals: { ...globals.browser, ...globals.node },
      },
    },
    {
      files: ["**/*.{js,cjs,mjs}"],
      rules: {
        "@typescript-eslint/no-require-imports": "off",
      },
    },
    ...strictConfigs,
    ...(tsconfigRootDir ? typedConfigs(tsconfigRootDir) : []),
    baseStrictConfig,
    { rules },
    prettier,
    globalIgnores([...commonIgnores, ...ignores]),
  ]);
}
