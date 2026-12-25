import {
  CurrencyType as CT,
  OTCOrderType,
  OTCTradeStatusType,
  type CurrencyType,
  type OTCLimitOrderCancelReasonType,
  type OTCTradeOutputDTOV1,
} from "@narbit/data/model";
import { getApiErrorMessage } from "@narbit/data";

const ALIAS: Record<string, CurrencyType> = {
  TMN: CT.IRR,
};

type OrderState = Pick<OTCTradeOutputDTOV1, "order_type" | "status_type">;

export function isOpenLimitOrder(trade: OrderState): boolean {
  return (
    trade.order_type === OTCOrderType.LIMIT &&
    trade.status_type === OTCTradeStatusType.OPEN
  );
}

/**
 * Which hero a limit order's detail page shows. `placed` is the green
 * confirmation right after submitting; the same open order opened later
 * (from history) is `in-progress`.
 */
export type LimitOrderHeroState =
  | "placed"
  | "in-progress"
  | "expired"
  | "canceled";

const OPEN_ORDER_DESCRIPTION =
  "سفارش شما ثبت شد و در حال انجام است. پس از تکمیل به شما اطلاع رسانی خواهد شد.";

/**
 * Detail-page heading for a limit order that has not traded. Null otherwise:
 * a limit order that fired reads like any other completed trade.
 * `justPlaced` is true only on the page the order form lands on.
 */
export function limitOrderHeading(
  trade: OrderState,
  { justPlaced }: { justPlaced: boolean }
): { state: LimitOrderHeroState; title: string; description?: string } | null {
  if (trade.order_type !== OTCOrderType.LIMIT) return null;
  switch (trade.status_type) {
    case OTCTradeStatusType.OPEN:
      return justPlaced
        ? {
            state: "placed",
            title: "ثبت موفق",
            description: OPEN_ORDER_DESCRIPTION,
          }
        : {
            state: "in-progress",
            title: "در حال انجام معامله...",
            description: OPEN_ORDER_DESCRIPTION,
          };
    case OTCTradeStatusType.CANCELED:
      return { state: "canceled", title: "سفارش لغو شد" };
    case OTCTradeStatusType.EXPIRED:
      return {
        state: "expired",
        title: "منقضی شده",
        description:
          "سفارش شما به قیمت مورد نظر نرسید و منقضی شد. لطفا دوباره تلاش کنید.",
      };
    default:
      return null;
  }
}

/** A limit order that left the book without trading: nothing was received. */
export function isUnfilledLimitOrder(trade: OrderState): boolean {
  return (
    trade.order_type === OTCOrderType.LIMIT &&
    (trade.status_type === OTCTradeStatusType.CANCELED ||
      trade.status_type === OTCTradeStatusType.EXPIRED)
  );
}

/**
 * The received leg to show, on the detail page and in the history list.
 * `output_amount` is set once the trade settles; until then (in progress) or
 * when it did not settle (failed), the expected output stands in. A limit
 * order that left the book unfilled (expired, cancelled) shows the amount it
 * was placed for, never an empty value.
 */
export function otcReceivedAmount(
  trade: OrderState &
    Pick<OTCTradeOutputDTOV1, "output_amount" | "expected_output_amount">
): string | null {
  if (isUnfilledLimitOrder(trade)) return trade.expected_output_amount;
  return trade.output_amount != null && trade.output_amount !== ""
    ? trade.output_amount
    : trade.expected_output_amount;
}

/** Whether the detail page lists the order's expiry date. */
export function showsLimitOrderExpiry(trade: OrderState): boolean {
  return (
    trade.order_type === OTCOrderType.LIMIT &&
    (trade.status_type === OTCTradeStatusType.OPEN ||
      trade.status_type === OTCTradeStatusType.EXPIRED)
  );
}

const LIMIT_CANCEL_REASON_LABEL: Record<OTCLimitOrderCancelReasonType, string> =
  {
    USER: "لغو توسط شما",
    ADMIN: "لغو توسط پشتیبانی",
    MARKET_INACTIVE: "غیرفعال شدن بازار",
    LIMIT_ORDER_DISABLED: "غیرفعال شدن معامله با قیمت ثابت",
    USER_INACTIVE: "غیرفعال شدن حساب کاربری",
  };

/** "علت لغو" for a cancelled limit order; null when the API gives none. */
export function limitOrderCancelReason(
  trade: Pick<OTCTradeOutputDTOV1, "status_type" | "cancel_reason_type">
): string | null {
  if (trade.status_type !== OTCTradeStatusType.CANCELED) return null;
  const reason = trade.cancel_reason_type;
  return reason ? (LIMIT_CANCEL_REASON_LABEL[reason] ?? null) : null;
}

/**
 * The API's Persian message when the error carries one (`message_fa`, or the
 * backend-localized `message` newer builds send instead), else `fallback`.
 */
export function otcErrorMessage(error: unknown, fallback: string): string {
  return getApiErrorMessage(error, "fa", fallback);
}

/** Map API / market strings to generated `CurrencyType` for path params. */
export function toCurrencyType(code: string): CurrencyType {
  const u = code.toUpperCase();
  if (ALIAS[u]) return ALIAS[u];
  if (Object.prototype.hasOwnProperty.call(CT, u)) {
    return CT[u as keyof typeof CT];
  }
  return u as CurrencyType;
}

/** User-facing label (e.g. IRR → TMN for Toman UI). */
export function displayCurrencyCode(code: string): string {
  const u = code.toUpperCase();
  if (u === "IRR" || u === "TMN" || u === "TMN") return "TMN";
  return u;
}
