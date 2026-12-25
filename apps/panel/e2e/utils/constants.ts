export const PANEL_ORIGIN =
  process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3101";

/** Primary dashboard tabs that render mobile BottomNav (`lg:hidden`). */
export const BOTTOM_NAV_PATHS = ["/", "/markets", "/trade", "/wallet"] as const;

export function hasE2eCredentials(): boolean {
  return Boolean(process.env.E2E_PHONE && process.env.E2E_PASSWORD);
}
