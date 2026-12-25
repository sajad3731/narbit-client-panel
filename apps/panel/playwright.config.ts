import { defineConfig, devices, type Project } from "@playwright/test";
import path from "node:path";
import { loadPanelE2eEnv } from "./e2e/utils/load-env";
import { hasE2eCredentials } from "./e2e/utils/constants";

loadPanelE2eEnv(__dirname);

/**
 * Use a dedicated port so E2E never reuses `pnpm dev` on :3001.
 * Next.js webpack HMR can leave GuestGuard stuck on "در حال بارگذاری...".
 */
const PORT = Number(process.env.PLAYWRIGHT_PORT ?? 3101);
const BASE_URL = process.env.PLAYWRIGHT_BASE_URL ?? `http://127.0.0.1:${PORT}`;

/**
 * Prefer Playwright-managed browsers. When CDN installs fail (geo blocks),
 * set `PLAYWRIGHT_USE_SYSTEM_CHROME=1` to drive installed Google Chrome instead.
 */
const useSystemChrome = process.env.PLAYWRIGHT_USE_SYSTEM_CHROME === "1";

/** Opt-in authenticated suite (phone/password in `.env.e2e` or E2E_AUTH=1). */
const runAuthenticated = process.env.E2E_AUTH === "1" || hasE2eCredentials();

const authDir = path.join(__dirname, "e2e", ".auth");
const authStorage = path.join(authDir, "user.json");

const chromeUse = {
  ...devices["Desktop Chrome"],
  ...(useSystemChrome ? { channel: "chrome" as const } : {}),
};

function authenticatedProject(name: string, use: Project["use"]): Project {
  return {
    name,
    testMatch: /authenticated\/.*\.spec\.ts/,
    dependencies: ["auth-setup"],
    use: {
      ...use,
      storageState: authStorage,
    },
    timeout: 60_000,
  };
}

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.PLAYWRIGHT_WORKERS
    ? Number(process.env.PLAYWRIGHT_WORKERS)
    : process.env.CI
      ? 2
      : 4,
  reporter: [["list"], ["html", { open: "never" }]],
  timeout: 45_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    locale: "fa-IR",
  },
  webServer: {
    // Production server on a dedicated port (not `next dev` — HMR stalls auth guards).
    command: `pnpm exec next start -H 127.0.0.1 -p ${PORT}`,
    cwd: __dirname,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    {
      name: "chromium",
      use: chromeUse,
      testMatch: /smoke\/.*\.spec\.ts/,
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
      testMatch: /smoke\/.*\.spec\.ts/,
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
      testMatch: /smoke\/.*\.spec\.ts/,
    },
    ...(runAuthenticated
      ? [
          {
            name: "auth-setup",
            testMatch: /auth\.setup\.ts/,
            use: chromeUse,
            timeout: 90_000,
          },
          authenticatedProject("chromium-authenticated", chromeUse),
          authenticatedProject("firefox-authenticated", {
            ...devices["Desktop Firefox"],
          }),
          authenticatedProject("webkit-authenticated", {
            ...devices["Desktop Safari"],
          }),
          authenticatedProject("mobile-chrome-authenticated", {
            ...devices["Pixel 7"],
          }),
          authenticatedProject("mobile-webkit-authenticated", {
            ...devices["iPhone 13"],
          }),
        ]
      : []),
  ],
});
