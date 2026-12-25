import { defineConfig } from "vite";
import vinext from "vinext";
import tailwindcss from "@tailwindcss/vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import { createHash } from "node:crypto";
import { patchCssModules } from "vite-css-modules";
import path from "node:path";

const dataSrc = path.resolve(import.meta.dirname, "../../libs/data/src");

export default defineConfig({
  resolve: {
    // Package subpath exports that tsconfig's `@narbit/data/*` wildcard would
    // otherwise send to a path that does not exist.
    alias: [
      { find: /^@narbit\/data\/(fetchers|hooks)\/([\w-]+)$/, replacement: `${dataSrc}/generated/$1/$2/$2.ts` },
    ],
  },
  plugins: [
    patchCssModules({ exportMode: "default" }),
    tailwindcss(),
    vinext(),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
  css: {
    modules: {
      generateScopedName(name: string, filename: string) {
        const relativePath = path.relative(import.meta.dirname, filename.replace(/\?.*$/, "")).replaceAll("\\", "/");
        return `_${name}_${createHash("sha256").update(relativePath).digest("hex").slice(0, 7)}`;
      },
    },
  },
});
