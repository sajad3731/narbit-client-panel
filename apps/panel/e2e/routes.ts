/**
 * Catalog of panel App Router pages for multi-browser smoke coverage.
 * Panel is fa-only — paths have no locale prefix.
 */

export const SAMPLE_UUID = "00000000-0000-4000-8000-000000000001";

export type PanelRoute = {
  /** App path (e.g. `/wallet`). */
  path: string;
  /** Short label used in test titles. */
  name: string;
  /** Guest-only (auth) routes — expect form UI, not AuthGuard. */
  access: "public" | "protected";
  /** Optional text that must appear when the page is reachable. */
  expectText?: string | RegExp;
  /**
   * When true, visiting while authenticated may leave this URL
   * (e.g. verification already completed → /profile/info or dashboard).
   */
  mayRedirectAway?: boolean;
  /** Renders mobile BottomNav on this path. */
  hasBottomNav?: boolean;
};

/** Public / guest routes (GuestGuard or no auth). */
export const PUBLIC_ROUTES: PanelRoute[] = [
  {
    name: "signin",
    path: "/signin",
    access: "public",
    expectText: "ورود",
  },
  {
    name: "signup",
    path: "/signup",
    access: "public",
    expectText: "ثبت نام",
  },
  {
    name: "forgot-password",
    path: "/forgot-password",
    access: "public",
    expectText: "فراموشی رمز عبور",
  },
  {
    name: "password-change-result",
    path: "/password-change/result",
    access: "public",
    expectText: "تغییر موفق",
  },
];

/** Protected dashboard / profile / verification routes (AuthGuard). */
export const PROTECTED_ROUTES: PanelRoute[] = [
  {
    name: "dashboard-home",
    path: "/",
    access: "protected",
    hasBottomNav: true,
  },
  {
    name: "markets",
    path: "/markets",
    access: "protected",
    hasBottomNav: true,
  },
  { name: "wallet", path: "/wallet", access: "protected", hasBottomNav: true },
  { name: "history", path: "/history", access: "protected" },
  { name: "trade", path: "/trade", access: "protected", hasBottomNav: true },
  { name: "trade-history", path: "/trade/history", access: "protected" },
  {
    name: "trade-detail",
    path: `/trade/${SAMPLE_UUID}`,
    access: "protected",
  },
  { name: "deposit-crypto", path: "/deposit/crypto", access: "protected" },
  { name: "deposit-fiat", path: "/deposit/fiat", access: "protected" },
  {
    name: "deposit-fiat-account-to-account",
    path: "/deposit/fiat/account-to-account",
    access: "protected",
  },
  {
    name: "deposit-fiat-card-to-card",
    path: "/deposit/fiat/card-to-card",
    access: "protected",
  },
  {
    name: "deposit-fiat-awaiting",
    path: "/deposit/fiat/awaiting",
    access: "protected",
  },
  {
    name: "deposit-fiat-detail",
    path: `/deposit/fiat/${SAMPLE_UUID}`,
    access: "protected",
  },
  { name: "withdraw-crypto", path: "/withdraw/crypto", access: "protected" },
  {
    name: "withdraw-crypto-result",
    path: `/withdraw/crypto/result/${SAMPLE_UUID}`,
    access: "protected",
  },
  { name: "withdraw-fiat", path: "/withdraw/fiat", access: "protected" },
  {
    name: "withdraw-fiat-detail",
    path: `/withdraw/fiat/${SAMPLE_UUID}`,
    access: "protected",
  },
  { name: "profile", path: "/profile", access: "protected" },
  { name: "profile-info", path: "/profile/info", access: "protected" },
  { name: "profile-banks", path: "/profile/banks", access: "protected" },
  {
    name: "profile-referrals",
    path: "/profile/referrals",
    access: "protected",
  },
  {
    name: "profile-notifications",
    path: "/profile/notifications",
    access: "protected",
  },
  {
    name: "profile-security",
    path: "/profile/security",
    access: "protected",
  },
  {
    name: "profile-security-change-password",
    path: "/profile/security/change-password",
    access: "protected",
  },
  {
    name: "profile-security-two-factor",
    path: "/profile/security/two-factor",
    access: "protected",
  },
  {
    name: "profile-security-sessions",
    path: "/profile/security/sessions",
    access: "protected",
  },
  {
    name: "profile-security-activity",
    path: "/profile/security/activity",
    access: "protected",
  },
  {
    name: "verification-level1-onboarding",
    path: "/verification/level1/onboarding",
    access: "protected",
    mayRedirectAway: true,
  },
  {
    name: "verification-level1-info",
    path: "/verification/level1/info",
    access: "protected",
    mayRedirectAway: true,
  },
  {
    name: "verification-level1-result",
    path: "/verification/level1/result",
    access: "protected",
    mayRedirectAway: true,
  },
  {
    name: "verification-level2-onboarding",
    path: "/verification/level2/onboarding",
    access: "protected",
    mayRedirectAway: true,
  },
  {
    name: "verification-level2-national-card",
    path: "/verification/level2/national-card",
    access: "protected",
    mayRedirectAway: true,
  },
  {
    name: "verification-level2-personal-image",
    path: "/verification/level2/personal-image",
    access: "protected",
    mayRedirectAway: true,
  },
  {
    name: "verification-level2-postal",
    path: "/verification/level2/postal",
    access: "protected",
    mayRedirectAway: true,
  },
  {
    name: "verification-level2-result",
    path: "/verification/level2/result",
    access: "protected",
    mayRedirectAway: true,
  },
];

export const ALL_ROUTES: PanelRoute[] = [...PUBLIC_ROUTES, ...PROTECTED_ROUTES];

export const MOBILE_SHELL_ROUTES = PROTECTED_ROUTES.filter(
  (r) => r.hasBottomNav
);

/**
 * Critical authenticated user-journey entry points for flow E2E specs.
 * Paths must also appear in `PROTECTED_ROUTES` for page-smoke coverage.
 */
export const FLOW_ROUTES = {
  trade: { name: "trade-flow", path: "/trade", expectText: "معامله آنی" },
  markets: {
    name: "markets-flow",
    path: "/markets",
    expectText: "بازار لحظه‌ای ارزهای دیجیتال",
  },
  depositCrypto: {
    name: "deposit-crypto-flow",
    path: "/deposit/crypto",
    expectText: "واریز رمز ارز",
  },
  depositFiatCard: {
    name: "deposit-fiat-card-flow",
    path: "/deposit/fiat/card-to-card",
    expectText: "انتخاب کارت مبدا",
  },
  depositFiatAccount: {
    name: "deposit-fiat-account-flow",
    path: "/deposit/fiat/account-to-account",
    expectText: "انتخاب حساب مبدا",
  },
  depositFiatAwaiting: {
    name: "deposit-fiat-awaiting",
    path: "/deposit/fiat/awaiting",
  },
  withdrawCrypto: {
    name: "withdraw-crypto-flow",
    path: "/withdraw/crypto",
    expectText: "انتخاب رمز ارز",
  },
  withdrawFiat: {
    name: "withdraw-fiat-flow",
    path: "/withdraw/fiat",
    expectText: "برداشت تومان",
  },
} as const;
