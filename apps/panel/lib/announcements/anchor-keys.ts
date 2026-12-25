/**
 * Alert anchor keys — PUBLIC CONTRACT WITH THE ADMIN PANEL.
 *
 * Admins position alerts by dropping them on these elements in the admin
 * preview; the backend stores the key (`announcement_routes.anchor_key`,
 * `announcements.default_anchor_key`) and every live alert is placed by
 * looking the key up again with `[data-alert-anchor="<key>"]`.
 *
 * DO NOT RENAME OR REMOVE A KEY. A stored key that no longer exists makes its
 * alerts fall back to `page-top` instead of the spot the admin chose. To move
 * an anchor, move the attribute to the new element and keep the key. New keys
 * are fine (kebab-case, describe the block, not its markup).
 *
 * Use the constants in JSX (`data-alert-anchor={ALERT_ANCHOR.WALLET_BALANCE_CARD}`)
 * rather than string literals, so a search for the key finds every use.
 */
export const ALERT_ANCHOR = {
  /** Empty slot at the top of every layout; the fallback for missing anchors. */
  PAGE_TOP: "page-top",
  DASHBOARD_SUMMARY: "dashboard-summary",
  DASHBOARD_QUICK_ACTIONS: "dashboard-quick-actions",
  DASHBOARD_MARKETS: "dashboard-markets",
  KYC_STATUS: "kyc-status",
  WALLET_BALANCE_CARD: "wallet-balance-card",
  WALLET_ASSETS_TABLE: "wallet-assets-table",
  DEPOSIT_FORM: "deposit-form",
  WITHDRAW_FORM: "withdraw-form",
  MARKETS_TABLE: "markets-table",
  HISTORY_LIST: "history-list",
  PROFILE_CONTENT: "profile-content",
} as const;

export type AlertAnchorKey = (typeof ALERT_ANCHOR)[keyof typeof ALERT_ANCHOR];

export const ALERT_ANCHOR_KEYS: readonly AlertAnchorKey[] =
  Object.values(ALERT_ANCHOR);

/**
 * Anchors that wrap a whole region. Dropping an alert inside one in the admin
 * preview yields PREPEND / APPEND (first / last child); every other anchor
 * only offers BEFORE / AFTER. Live rendering honours any placement on any key.
 */
export const CONTAINER_ANCHOR_KEYS: ReadonlySet<string> = new Set<string>([
  ALERT_ANCHOR.PAGE_TOP,
  ALERT_ANCHOR.DEPOSIT_FORM,
  ALERT_ANCHOR.WITHDRAW_FORM,
  ALERT_ANCHOR.PROFILE_CONTENT,
]);

export const ALERT_ANCHOR_ATTRIBUTE = "data-alert-anchor";
