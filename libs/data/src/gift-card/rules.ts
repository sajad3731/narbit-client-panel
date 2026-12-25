/**
 * Client-side gift card rules: display estimates, region labels and the error
 * codes the UI branches on. The server stays authoritative for all of them.
 */
import { decimalize } from "@narbit/utils";
import { getApiErrorDetail } from "../api-error";
import type {
  GiftCardCountryDTO,
  GiftCardOrderStatus,
  GiftCardRegion,
} from "./types";

export interface GiftCardQuote {
  subtotalUsdt: string;
  feeUsdt: string;
  taxUsdt: string;
  totalUsdt: string;
}

/**
 * `fee = round_up(quantity × unit × fee_rate, 0.01)` (spec §3) and the tax is
 * charged on that fee. Display only, for the moments the server's quote
 * (`POST /orders/quote`) is not on hand: it and the `order_intent` carry the
 * real numbers.
 */
export function quoteGiftCardOrder(
  unitPriceUsdt: string,
  feeRate: string,
  quantity: number,
  taxRate: string = "0"
): GiftCardQuote {
  const subtotal = decimalize(unitPriceUsdt).mul(quantity);
  const fee = subtotal.mul(feeRate).toDP(2, 0);
  const tax = fee.mul(taxRate).toDP(2, 0);
  return {
    subtotalUsdt: subtotal.toFixed(2),
    feeUsdt: fee.toFixed(2),
    taxUsdt: tax.toFixed(2),
    totalUsdt: subtotal.add(fee).add(tax).toFixed(2),
  };
}

function regionName(code: string, locale: string): string {
  try {
    return new Intl.DisplayNames([locale], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

function flagEmoji(code: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return "";
  const REGIONAL_INDICATOR_A = 0x1f1e6;
  return String.fromCodePoint(
    ...[...code].map((c) => REGIONAL_INDICATOR_A + c.charCodeAt(0) - 65)
  );
}

/** The API sends codes only; admins can add any country, so derive the rest. */
export function toGiftCardRegion(country: GiftCardCountryDTO): GiftCardRegion {
  const code = country.country_code.toUpperCase();
  return {
    code,
    currency: country.currency_code,
    nameFa: regionName(code, "fa"),
    nameEn: regionName(code, "en"),
    flag: flagEmoji(code),
  };
}

export function isOpenGiftCardOrder(status: GiftCardOrderStatus): boolean {
  return status === "PENDING" || status === "IN_PROGRESS";
}

export function isDeliveredGiftCardOrder(status: GiftCardOrderStatus): boolean {
  return status === "COMPLETED" || status === "PARTIALLY_COMPLETED";
}

const ORDER_BLOCKING_ERROR_CODES: ReadonlySet<string> = new Set([
  "GIFT_CARD_PRICE_CHANGED",
  "GIFT_CARD_CATALOGUE_INACTIVE",
  "GIFT_CARD_INSUFFICIENT_USDT",
  "GIFT_CARD_ORDER_INTENT_INVALID",
  "GIFT_CARD_QUANTITY_OUT_OF_RANGE",
  "GIFT_CARD_BRAND_NOT_FOUND",
  "CARD_SERVICE_KYC_LEVEL_INSUFFICIENT",
]);

/** The order as reviewed can no longer go through: another OTP won't help. */
export function isGiftCardOrderBlockedError(error: unknown): boolean {
  const code = getApiErrorDetail(error)?.code;
  return code !== undefined && ORDER_BLOCKING_ERROR_CODES.has(code);
}

/** Longest discount code the API accepts. */
export const GIFT_CARD_DISCOUNT_CODE_MAX_LENGTH = 64;

/** Codes are typed or pasted: drop the whitespace around them; blank is no code. */
export function normalizeGiftCardDiscountCode(
  code: string | null | undefined
): string | null {
  const trimmed = code?.trim().slice(0, GIFT_CARD_DISCOUNT_CODE_MAX_LENGTH);
  return trimmed ? trimmed : null;
}

/**
 * The server refused the discount code itself: unknown, expired, used up
 * (`GIFT_CARD_DISCOUNT_CODE_NOT_FOUND`) or not valid for this gift card
 * (`GIFT_CARD_DISCOUNT_CODE_NOT_APPLICABLE`). The order is still fine: it can
 * be priced and placed without the code.
 *
 * Matched by family and by the argument the error points at, not by a list of
 * codes: the backend adds refusal reasons the spec does not carry yet.
 */
export function isGiftCardDiscountCodeError(error: unknown): boolean {
  const detail = getApiErrorDetail(error);
  return (
    detail?.code?.startsWith("GIFT_CARD_DISCOUNT_CODE_") === true ||
    detail?.argument === "discount_code"
  );
}

export function isGiftCardCannotCancelError(error: unknown): boolean {
  return getApiErrorDetail(error)?.code === "GIFT_CARD_ORDER_CANNOT_CANCEL";
}

export function isGiftCardRevealLockedError(error: unknown): boolean {
  return getApiErrorDetail(error)?.code === "GIFT_CARD_REVEAL_LOCKED";
}

/**
 * Seconds left on a reveal lock, or null when the server did not say.
 * TODO(gift-card-api): `GiftCardRevealLockedError` has to send
 * `retry_after_seconds`; archipy merges `additional_data` into `detail`.
 */
export function getGiftCardRevealRetryAfter(error: unknown): number | null {
  const detail = getApiErrorDetail(error) as
    | { retry_after_seconds?: unknown }
    | undefined;
  const seconds = Number(detail?.retry_after_seconds);
  return Number.isFinite(seconds) && seconds > 0 ? seconds : null;
}
