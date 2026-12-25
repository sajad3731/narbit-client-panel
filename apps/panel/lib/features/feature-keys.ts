/**
 * Feature-toggle keys, mirroring the backend feature registry.
 *
 * Keys are hierarchical via underscore segments (SUPPORT is the parent of
 * SUPPORT_CALL / SUPPORT_CHAT / SUPPORT_EMAIL). Parent aggregation is computed
 * by the backend — never re-derive a parent's state from its children on the
 * client; always read each key's state directly from the API response.
 */
export const FEATURE_KEYS = [
  "DEPOSIT",
  "DEPOSIT_FIAT",
  "DEPOSIT_FIAT_CARD",
  "DEPOSIT_FIAT_ACCOUNT",
  "DEPOSIT_CRYPTO",
  "WITHDRAWAL",
  "WITHDRAWAL_FIAT",
  "WITHDRAWAL_CRYPTO",
  "TRADE",
  "TRADE_SIMPLE",
  "TRADE_LIMIT",
  "VERIFICATION",
  "VERIFICATION_ONE",
  "VERIFICATION_TWO",
  "PROFILE",
  "PROFILE_EMAIL",
  "PROFILE_REFERRAL",
  "PROFILE_NOTIFICATION",
  "PROFILE_BANK",
  "PROFILE_BANK_IBAN",
  "PROFILE_BANK_CARD",
  "SUPPORT",
  "SUPPORT_CALL",
  "SUPPORT_CHAT",
  "SUPPORT_EMAIL",
  "WALLET",
  "WALLET_PNL",
  "CURRENCY_PRICE",
  "PROFILE_GIFT",
  "DEPOSIT_FIAT_LARGE_AMOUNTS",
  "VIRTUAL_CARD",
  "VIRTUAL_CARD_ISSUE",
  "VIRTUAL_CARD_TOPUP",
  "GIFT_CARD",
  "GIFT_CARD_BUY",
  "PROFILE_PASSKEY",
] as const;

export type FeatureKey = (typeof FEATURE_KEYS)[number];

/** Runtime guard for dict keys coming off the wire. */
export function isFeatureKey(v: string): v is FeatureKey {
  return (FEATURE_KEYS as readonly string[]).includes(v);
}

/**
 * Route prefix each routed feature serves, for documentation/tests — not used
 * for runtime matching. Verified against the folders under
 * `apps/panel/app/`. Keys that gate widgets or modals rather than
 * routes (CURRENCY_PRICE, WALLET_PNL, PROFILE_EMAIL, SUPPORT and its
 * children) have no entry, and neither do DEPOSIT_CRYPTO / WITHDRAWAL_CRYPTO
 * until their routes exist.
 */
export const FEATURE_ROUTES: Partial<Record<FeatureKey, string>> = {
  DEPOSIT: "/deposit",
  DEPOSIT_FIAT: "/deposit/fiat",
  DEPOSIT_FIAT_CARD: "/deposit/fiat/card-to-card",
  DEPOSIT_FIAT_ACCOUNT: "/deposit/fiat/account-to-account",
  WITHDRAWAL: "/withdraw",
  WITHDRAWAL_FIAT: "/withdraw/fiat",
  TRADE: "/trade",
  // Both order types share /trade; `?type=` picks which one the route serves.
  TRADE_SIMPLE: "/trade",
  TRADE_LIMIT: "/trade?type=limit",
  VERIFICATION: "/verification",
  VERIFICATION_ONE: "/verification/level1",
  VERIFICATION_TWO: "/verification/level2",
  PROFILE: "/profile",
  PROFILE_REFERRAL: "/profile/referrals",
  PROFILE_NOTIFICATION: "/profile/notifications",
  // PROFILE_BANK gates the bank-accounts page; the IBAN/CARD children gate the
  // add-account method choice (no standalone routes).
  PROFILE_BANK: "/profile/banks",
  WALLET: "/wallet",
  PROFILE_GIFT: "/profile/gift",
  DEPOSIT_FIAT_LARGE_AMOUNTS: "/deposit/fiat/large-amount",
  VIRTUAL_CARD: "/card",
  VIRTUAL_CARD_ISSUE: "/card/issue",
  VIRTUAL_CARD_TOPUP: "/card/charge",
  GIFT_CARD: "/gift-cards",
  PROFILE_PASSKEY: "/profile/security/passkeys",
};
