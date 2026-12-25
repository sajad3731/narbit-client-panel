/**
 * Virtual card domain types (Visa + Mastercard product lineup).
 *
 * Not Orval-generated yet: the backend has no card endpoints, so these mirror
 * the contract proposed in `docs/visa-card-api.md`. When the endpoints land,
 * keep these names as the normalized shapes and map generated DTOs onto them.
 *
 * Monetary values are decimal strings (never JS numbers) — see `docs/MONEY.md`.
 * Card balances are USD; funding is debited from the user's USDT wallet.
 *
 * Rule: a user may hold at most one active card per product.
 */

export type CardNetwork = "VISA" | "MASTERCARD";

/** Visual theme key for the card face; one per product. */
export type CardTheme =
  | "classic"
  | "platinum"
  | "business"
  | "corporate"
  | "mc-standard"
  | "mc-world";

export interface CardLimitsConfig {
  /** Max single purchase, USD. */
  perTransactionUsd: string;
  dailyUsd: string;
  monthlyUsd: string;
}

export interface CardProduct {
  /** Stable id, e.g. `visa-business`. Used in URLs (`?product=`). */
  id: string;
  network: CardNetwork;
  /** Latin product name as printed by the network, e.g. `Visa Business`. */
  name: string;
  /** Persian tier label, e.g. `بیزینس`. */
  tierFa: string;
  /** One-line Persian positioning. */
  bestForFa: string;
  /** Short Persian feature bullets shown in the picker. */
  highlightsFa: string[];
  theme: CardTheme;
  /** One-time issue fee, charged in USDT. */
  issueFeeUsdt: string;
  /** Top-up fee as a percent string, e.g. `"1"` = 1%. */
  topUpFeePercent: string;
  minTopUpUsd: string;
  maxTopUpUsd: string;
  /** USDT → USD conversion applied on top-up. */
  usdtUsdRate: string;
  limits: CardLimitsConfig;
  /** Masked BIN prefix shown on placeholders, e.g. `4719 38`. */
  binPreview: string;
  /** Marketing flag for the picker ("محبوب"). */
  recommended?: boolean;
}

export type VirtualCardStatus = "PENDING" | "ACTIVE" | "FROZEN" | "TERMINATED";

export interface VirtualCardLimits extends CardLimitsConfig {
  /** Spent so far in the current day / month window, USD. */
  dailySpentUsd: string;
  monthlySpentUsd: string;
}

export interface VirtualCard {
  uuid: string;
  productId: string;
  network: CardNetwork;
  /** Product name snapshot at issue time, e.g. `Visa Business`. */
  productName: string;
  theme: CardTheme;
  status: VirtualCardStatus;
  last4: string;
  /** e.g. `4719 38•• •••• 2039` */
  maskedPan: string;
  expMonth: string;
  expYear: string;
  /** Latin, upper-case embossed name. */
  holderName: string;
  balanceUsd: string;
  limits: VirtualCardLimits;
  createdAt: string;
}

export interface RevealedCardDetails {
  cardUuid: string;
  pan: string;
  cvv: string;
  expMonth: string;
  expYear: string;
  holderName: string;
  /** ISO timestamp after which the UI must hide the details again. */
  expiresAt: string;
}

export type CardTransactionType = "TOPUP" | "PURCHASE" | "REFUND" | "FEE";
export type CardTransactionStatus = "COMPLETED" | "PENDING" | "DECLINED";

export interface CardTransaction {
  uuid: string;
  cardUuid: string;
  type: CardTransactionType;
  status: CardTransactionStatus;
  /** Signed from the card's point of view: + credit, − debit. USD. */
  amountUsd: string;
  /** USDT debited from the wallet for this entry (top-ups, fees). */
  walletAmountUsdt?: string;
  merchant?: string;
  /** Merchant category for icons: `ads`, `subscription`, `shopping`, … */
  category?: string;
  description?: string;
  createdAt: string;
}

export interface CardTopUpQuote {
  /** USD credited to the card. */
  amountUsd: string;
  feeUsdt: string;
  /** Total debited from the USDT wallet (amount + fee). */
  totalUsdt: string;
  rate: string;
}

export interface IssueCardInput {
  productId: string;
  holderName: string;
  /** Optional first top-up in USD; `"0"` or absent = issue empty. */
  initialTopUpUsd?: string;
  otp: string;
}

export interface IssueCardQuote {
  productId: string;
  issueFeeUsdt: string;
  topUp: CardTopUpQuote | null;
  totalUsdt: string;
}

export interface TopUpCardInput {
  cardUuid: string;
  amountUsd: string;
  otp: string;
}

export interface ListCardTransactionsParams {
  /** Omit for all of the user's cards. */
  cardUuid?: string;
  type?: CardTransactionType;
  page?: number;
  pageSize?: number;
}

export interface CardTransactionPage {
  items: CardTransaction[];
  page: number;
  pageSize: number;
  total: number;
  hasMore: boolean;
}
