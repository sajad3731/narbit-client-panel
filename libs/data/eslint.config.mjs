import { baseConfig } from "@narbit/eslint-config/base";

export default baseConfig({
  tsconfigRootDir: import.meta.dirname,
  ignores: ["src/generated/**"],
});
