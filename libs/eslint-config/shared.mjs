import eslintComments from "@eslint-community/eslint-plugin-eslint-comments/configs";
import importPlugin from "eslint-plugin-import";
import unusedImports from "eslint-plugin-unused-imports";

// Ignores shared by every workspace package.
export const commonIgnores = [
  "node_modules/**",
  "dist/**",
  "build/**",
  "out/**",
  ".next/**",
  ".turbo/**",
  "coverage/**",
  "storybook-static/**",
  "next-env.d.ts",
];

// Strict rules shared by every package. Anything that can hide a bug or
// leave dead code behind is an error, not a warning.
export const strictConfigs = [
  eslintComments.recommended,
  {
    linterOptions: {
      reportUnusedDisableDirectives: "error",
    },
    plugins: {
      "unused-imports": unusedImports,
    },
    rules: {
      // Dead code — unused imports are auto-removed by `eslint --fix`.
      "@typescript-eslint/no-unused-vars": "off",
      "unused-imports/no-unused-imports": "error",
      "unused-imports/no-unused-vars": [
        "error",
        {
          vars: "all",
          args: "after-used",
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrors: "none",
          ignoreRestSiblings: true,
        },
      ],
      "@typescript-eslint/no-unused-expressions": [
        "error",
        { allowShortCircuit: true, allowTernary: true },
      ],

      // TypeScript escape hatches.
      "@typescript-eslint/ban-ts-comment": [
        "error",
        {
          "ts-expect-error": "allow-with-description",
          "ts-ignore": true,
          "ts-nocheck": true,
          "ts-check": false,
          minimumDescriptionLength: 5,
        },
      ],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "inline-type-imports" },
      ],

      // eslint-disable comments must be scoped and explained.
      "@eslint-community/eslint-comments/no-unlimited-disable": "error",
      "@eslint-community/eslint-comments/disable-enable-pair": [
        "error",
        { allowWholeFile: true },
      ],
      "@eslint-community/eslint-comments/require-description": [
        "error",
        { ignore: ["eslint-enable"] },
      ],

      // Correctness.
      eqeqeq: ["error", "always", { null: "ignore" }],
      "no-console": ["error", { allow: ["warn", "error"] }],
      "no-debugger": "error",
      "no-var": "error",
      "prefer-const": "error",
    },
  },
  {
    // CLI scripts and e2e helpers report progress on stdout.
    files: ["scripts/**", "e2e/**"],
    rules: { "no-console": "off" },
  },
];

// Extra rules for the Next preset (react-hooks and import plugins loaded).
export const nextStrictRules = {
  "react-hooks/exhaustive-deps": "error",
  "import/no-duplicates": "error",
};

// Extra config for the base preset (registers the import plugin itself).
export const baseStrictConfig = {
  plugins: { import: importPlugin },
  rules: {
    "import/no-duplicates": "error",
  },
};

// Files outside each package's tsconfig `include` (tests, tool configs).
const untypedFiles = [
  "**/*.test.{ts,tsx}",
  "**/*.spec.{ts,tsx}",
  "*.config.ts",
  "*.shims.d.ts",
];

/**
 * Type-aware rules that catch real runtime bugs (unhandled promises,
 * non-exhaustive switches). Needs the package's tsconfig directory.
 * @param {string} tsconfigRootDir
 */
export function typedConfigs(tsconfigRootDir) {
  return [
    {
      files: ["**/*.{ts,tsx}"],
      ignores: untypedFiles,
      languageOptions: {
        parserOptions: { projectService: true, tsconfigRootDir },
      },
      rules: {
        "@typescript-eslint/no-floating-promises": "error",
        "@typescript-eslint/no-misused-promises": [
          "error",
          { checksVoidReturn: { attributes: false } },
        ],
        "@typescript-eslint/await-thenable": "error",
        "@typescript-eslint/no-unnecessary-type-assertion": "error",
        "@typescript-eslint/switch-exhaustiveness-check": [
          "error",
          { considerDefaultExhaustiveForUnions: true },
        ],
      },
    },
  ];
}
