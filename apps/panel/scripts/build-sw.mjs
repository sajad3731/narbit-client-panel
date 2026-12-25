#!/usr/bin/env node
/**
 * Generates `public/sw.js` from `sw/sw-template.js`.
 *
 * Runs via `prebuild` / `predev`. Two substitutions:
 *
 *   __APP_VERSION__  → NEXT_PUBLIC_APP_VERSION (the CI tag), or a dev fallback.
 *   __PRECACHE__     → the offline shell's asset list.
 *
 * The version substitution is the whole update mechanism: it makes the shipped
 * bytes of `/sw.js` differ on every release, which is what `registration.update()`
 * compares. If the version stops changing per build, update detection silently
 * dies — see docs/PWA.md.
 *
 * A no-op bundler is deliberate. `@serwist/next` and `next-pwa` inject webpack
 * plugins, and panel builds with Turbopack (Next 16). Owning ~400 lines of
 * plain SW source is cheaper than owning that coupling, and lets the fetch
 * handler be allowlist-only rather than inheriting cache-happy Workbox recipes.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const appRoot = join(here, "..");

const TEMPLATE = join(appRoot, "sw", "sw-template.js");
const OUTPUT = join(appRoot, "public", "sw.js");

/**
 * Precached at install so the offline page renders with no network at all.
 * The illustration is inlined in the page (`offline-illustration.ts`), so it
 * does not need its own cache entry.
 */
const PRECACHE = [
  "/offline",
  "/favicon.ico",
  "/android-chrome-192x192.png",
  "/android-chrome-512x512.png",
];

function resolveVersion() {
  const fromEnv = process.env.NEXT_PUBLIC_APP_VERSION?.trim();
  if (fromEnv) return fromEnv;

  // Local dev / untagged builds: still unique per run so the update path is
  // exercisable, but obviously not a release.
  return `dev-${Date.now()}`;
}

function main() {
  if (!existsSync(TEMPLATE)) {
    console.error(`[build-sw] template not found: ${TEMPLATE}`);
    process.exit(1);
  }

  const version = resolveVersion();
  const template = readFileSync(TEMPLATE, "utf8");

  // Substitutions are anchored to the declaration lines, not done with a bare
  // string replace: both placeholder tokens also appear in the template's
  // header comment, and a naive `.replace()` rewrites the prose and leaves the
  // real declaration untouched — which produces a syntactically invalid worker
  // that fails only at registration time, in the browser.
  const output = [
    [
      /^const VERSION = "__APP_VERSION__";$/m,
      `const VERSION = ${JSON.stringify(version)};`,
    ],
    [
      /^const PRECACHE_URLS = __PRECACHE__;$/m,
      `const PRECACHE_URLS = ${JSON.stringify(PRECACHE, null, 2)};`,
    ],
  ].reduce((source, [pattern, replacement]) => {
    if (!pattern.test(source)) {
      console.error(`[build-sw] template declaration not found for ${pattern}`);
      process.exit(1);
    }
    return source.replace(pattern, () => replacement);
  }, template);

  if (output.includes("__APP_VERSION__;") || output.includes("__PRECACHE__;")) {
    console.error("[build-sw] a placeholder survived substitution");
    process.exit(1);
  }

  writeFileSync(OUTPUT, output, "utf8");
  console.log(`[build-sw] wrote public/sw.js (version: ${version})`);
}

main();
