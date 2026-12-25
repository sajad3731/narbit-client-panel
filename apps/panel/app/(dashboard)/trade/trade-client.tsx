"use client";

import React, {
  useState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient, type Query } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Alert,
  AlertDescription,
  Button,
  Tabs,
  TabsList,
  TabsTrigger,
  Slider,
  Input,
  cn,
  Skeleton,
  CircularProgress,
} from "@narbit/uikit";
import {
  History,
  ChevronDown,
  Loader2,
  ArrowLeft,
  ChartLineIcon,
  CirclePlus,
  CircleAlert,
} from "lucide-react";
import {
  decimalize,
  getTickSizeDecimals,
  normalizeAmountInput,
  parsePositiveAmount,
  parseAmountInput,
  formatIrt,
  persianNumbers,
} from "@narbit/utils";
import {
  useOtcSearchBaseCurrencies,
  useOtcCreateTrade,
  useOtcCreateLimitOrder,
  useOtcSearchTrades,
  useOtcAddFavoriteCurrency,
  useOtcRemoveFavoriteCurrency,
  getOtcGetQuoteQueryKey,
  getOtcGetLimitOrderParamsQueryKey,
  getOtcSearchBaseCurrenciesQueryKey,
  getOtcListQuotesForBaseQueryKey,
  getOtcSearchTradesQueryKey,
  otcGetQuote,
} from "@narbit/data/hooks/otc";
import { getLedgerGetUserBalanceQueryKey } from "@narbit/data/hooks/ledger";
import {
  normalizeOtcListQuotesForBaseResponse,
  normalizeOtcQuote,
  toOtcLimitPriceRequest,
  type OtcLimitOrderParamsNormalized,
} from "@narbit/data";
import { invalidateAfterTrade } from "@/lib/api";
import {
  SUPPRESS_ERROR_TOAST,
  SUPPRESS_QUERY_ERROR_TOAST,
} from "@/lib/api/query-client";
import { useOfflineGate } from "@/components/offline-gate";
import {
  useOtcListQuotesForBaseNormalized,
  useLedgerGetUserBalanceNormalized,
  useOtcGetQuoteNormalized,
  useOtcGetLimitOrderParamsNormalized,
} from "@narbit/data/hooks";
import {
  TradeSideType,
  AccountType,
  OTCTradeStatusType,
  type OTCQuoteOutputDTOV1,
  type CurrencyType,
  type OTCBaseCurrencyOutputDTOV1,
  type OTCQuoteForBaseOutputDTOV1,
} from "@narbit/data/model";
import {
  normalizeTradeCurrencyCode,
  parseTradeOrderType,
  parseTradeSide,
  replaceTradeSearchParams,
  sameTradeCurrencyCode,
  TRADE_ORDER_TYPE_PARAM,
  TRADE_SIDE_PARAM,
  type TradeOrderType,
  type TradeSide,
} from "@/lib/trade-href";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import dynamic from "next/dynamic";
import { useAuthStore } from "@/lib/auth";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { FeatureGuard } from "@/components/features";
import { useFeature } from "@/lib/features";
import {
  displayCurrencyCode,
  otcErrorMessage,
  toCurrencyType,
} from "./otc-helpers";
import { OTC_DEFAULT_BASE_PARAMS } from "./otc-base-currencies-params";
import { RemoteLogoImage } from "@/components/remote-logo-image";
import {
  PriceSectionSkeleton,
  TradePageSkeleton,
} from "./_components/trade-skeletons";
import { useCountdown } from "@/lib/hooks/use-countdown";
import { historyHref } from "@/app/(dashboard)/history/_lib/search-params";
import { useBalanceVisibility } from "@/lib/balance-visibility";
import { PriceChartsModal } from "./_components/price-charts-modal";
import PriceSection, {
  showsSecondaryUsdtPrice,
} from "./_components/PriceSection";
import {
  isUsdtIrtPair,
  shouldShowUsdtIrtHaltNotice,
  useUsdtIrtTradingHalted,
} from "./_components/usdt-irt-notice";
import { TradePageShell } from "./_components/trade-page-shell";
import {
  TRADE_TYPE_FEATURE,
  TradeTypeModalDrawer,
} from "@/components/trade/trade-type-modal-drawer";

const OtcCurrencyPickerModal = dynamic(
  () =>
    import("./otc-currency-picker-modal").then((m) => m.OtcCurrencyPickerModal),
  { ssr: false }
);

const PERCENT_MARKS = [100, 75, 50, 25, 0] as const;

const ORDER_TYPE_LABEL: Record<TradeOrderType, string> = {
  market: "معامله آنی",
  limit: "معامله با قیمت ثابت",
};

/** Only asks whether any order is open, so one row is enough. */
const OPEN_ORDERS_PARAMS = {
  status_types: [OTCTradeStatusType.OPEN],
  page: 1,
  page_size: 1,
};

/** Visual freshness ring for the streamed quote. */
const QUOTE_COUNTDOWN_SECONDS = 30;
/** How often the limit form refreshes its params (applied price, open orders). */
const LIMIT_PARAMS_REFETCH_MS = 30_000;

type TradePair = { base: string; quote: string };
type ChartPair = TradePair & {
  side: TradeSideType;
  /** The base's quotes loaded and it has none, so there is no chart to show. */
  noQuotes: boolean;
  /** The pair's quote request failed; no live price is on its way. */
  quoteError: boolean;
};

interface TradeDetails {
  mode: "buy" | "sell";
  payAmount: string;
  receiveAmount: string;
  payCurrency: string;
  receiveCurrency: string;
  rate: number;
  baseCurrency: string;
  quoteCurrency: string;
  createTradeBaseAmount: string;
  /** Tick-size decimals for the pair, so a re-quote can round the same way. */
  baseAmountDecimals: number;
  quoteAmountDecimals: number;
}

interface LimitOrderDetails {
  mode: "buy" | "sell";
  payAmount: string;
  receiveAmount: string;
  payCurrency: string;
  receiveCurrency: string;
  baseCurrency: string;
  quoteCurrency: string;
  /** Base-unit quantity sent as `amount`. */
  baseAmount: string;
  /** Plain numeric price in the quote's display currency (Toman for IRR). */
  limitPrice: string;
  /** Days an unfilled order stays open (`max_lifetime_days`). */
  lifetimeDays: number;
  payLogoUrl?: string;
  receiveLogoUrl?: string;
}

/**
 * Formats an amount the user is actively typing.
 *
 * The integer part gets locale grouping, but the fractional part is echoed back
 * exactly as typed. Running the whole value through `formatIrt` would hand it to
 * `Intl.NumberFormat`, which drops trailing zeros — so typing `0.0010` came back
 * as `0.001`, eating the keystroke and making one backspace look like two.
 */
function formatTypedAmount(raw: string, maxDecimals: number): string {
  const dotIndex = raw.indexOf(".");
  const intPart = dotIndex === -1 ? raw : raw.slice(0, dotIndex);
  const grouped = formatIrt(intPart || "0", { maximumFractionDigits: 0 });
  if (dotIndex === -1 || maxDecimals <= 0) return grouped;
  const fraction = raw
    .slice(dotIndex + 1)
    .replace(/\D/g, "")
    .slice(0, maxDecimals)
    .split("")
    .map((c) => persianNumbers[Number(c)])
    .join("");
  return `${grouped}.${fraction}`;
}

/** `Decimal.ROUND_UP` / `Decimal.ROUND_DOWN` — decimal.js is not imported here. */
const ROUND_UP = 0;
const ROUND_DOWN = 1;

/**
 * "دریافت" as a fixed-decimals string. A limit buy blocks
 * `amount × limit_price`, so rounding the quantity up could ask for more than
 * the pay amount (and more than the balance at 100%).
 */
function fixReceiveAmount(
  value: ReturnType<typeof decimalize>,
  decimals: number,
  isLimit: boolean
): string {
  return isLimit
    ? value.toFixed(decimals, ROUND_DOWN)
    : value.toFixed(decimals);
}

/**
 * Formats a quote limit at the currency's own `precision`. The min bound rounds
 * up and the max bound rounds down, so every value shown is one that validation
 * (which compares against the unrounded limits) actually accepts.
 */
function formatQuoteLimit(
  value: string,
  decimals: number,
  bound: "min" | "max"
): string | null {
  try {
    const d = decimalize(value).toDP(
      decimals,
      bound === "min" ? ROUND_UP : ROUND_DOWN
    );
    return formatIrt(d.toFixed(), { maximumFractionDigits: decimals });
  } catch {
    return null;
  }
}

function getTradeLimits(
  mode: "buy" | "sell",
  quote: OTCQuoteOutputDTOV1
): { min: string; max: string } {
  if (mode === "buy") {
    return {
      min: quote.min_order_value,
      max: quote.max_order_value,
    };
  }
  return {
    min: quote.min_amount,
    max: quote.max_amount,
  };
}

/** Min → max → balance. Returns null when the pay field has no valid amount yet. */
function getTradeValidationError({
  price,
  quote,
  payAmount,
  payBalance,
  mode,
}: {
  price: ReturnType<typeof decimalize> | null;
  quote: OTCQuoteOutputDTOV1 | undefined;
  payAmount: string;
  payBalance: ReturnType<typeof decimalize>;
  mode: "buy" | "sell";
}): string | null {
  const amount = parsePositiveAmount(payAmount);
  if (!amount) {
    return null;
  }

  if (!price || !quote) {
    return "قیمت لحظه‌ای در دسترس نیست.";
  }

  const { min, max } = getTradeLimits(mode, quote);
  let minLimit: ReturnType<typeof decimalize>;
  let maxLimit: ReturnType<typeof decimalize>;
  try {
    minLimit = decimalize(min);
    maxLimit = decimalize(max);
  } catch {
    return "قیمت لحظه‌ای در دسترس نیست.";
  }

  if (amount.lt(minLimit)) {
    return mode === "buy"
      ? "مبلغ پرداخت کمتر از حداقل مجاز است."
      : "مبلغ فروش کمتر از حداقل مجاز است.";
  }

  if (amount.gt(maxLimit)) {
    return mode === "buy"
      ? "مبلغ پرداخت بیشتر از حداکثر مجاز است."
      : "مبلغ فروش بیشتر از حداکثر مجاز است.";
  }

  if (amount.gt(payBalance)) {
    return "موجودی شما کافی نیست.";
  }

  return null;
}

/**
 * A limit order is bounded by `limit-order-params`, not by the market quote:
 * the base quantity must sit on `base_amount_tick_size`, its value
 * (`amount × limit_price`) must fall within `min_order_value` and
 * `max_order_value`, and the pay leg must cover what the order blocks. A buy
 * blocks the order value, which the rounded-down quantity can bring under the
 * typed "پرداخت". Null until the quantity and the price are both set.
 */
function getLimitOrderValidationError({
  mode,
  baseAmount,
  limitPrice,
  params,
  payBalance,
  quoteCode,
  quoteDecimals,
  baseDecimals,
}: {
  mode: "buy" | "sell";
  baseAmount: ReturnType<typeof decimalize> | null;
  limitPrice: ReturnType<typeof decimalize> | null;
  params: OtcLimitOrderParamsNormalized;
  payBalance: ReturnType<typeof decimalize>;
  quoteCode: string;
  quoteDecimals: number;
  baseDecimals: number;
}): string | null {
  if (!baseAmount || !limitPrice) return null;
  const tick = decimalize(params.base_amount_tick_size);
  if (tick.gt(0) && !baseAmount.mod(tick).eq(0)) {
    return `مقدار باید مضربی از ${formatIrt(tick.toString(), { maximumFractionDigits: baseDecimals })} باشد.`;
  }
  const value = baseAmount.mul(limitPrice);
  if (value.lt(decimalize(params.min_order_value))) {
    const min =
      formatQuoteLimit(params.min_order_value, quoteDecimals, "min") ??
      params.min_order_value;
    return `ارزش سفارش باید حداقل ${min} ${quoteCode} باشد.`;
  }
  if (value.gt(decimalize(params.max_order_value))) {
    const max =
      formatQuoteLimit(params.max_order_value, quoteDecimals, "max") ??
      params.max_order_value;
    return `ارزش سفارش باید حداکثر ${max} ${quoteCode} باشد.`;
  }
  const blocked = mode === "buy" ? value : baseAmount;
  if (blocked.gt(payBalance)) {
    return "موجودی شما کافی نیست.";
  }
  return null;
}

/**
 * Re-derives the confirm sheet's amounts against a newer quote.
 *
 * The price moves while the sheet is open (the card re-quotes on its timer,
 * and the sheet reads that same quote). "پرداخت" is what the user committed to
 * spending, so it is the anchor: only "دریافت" moves — and with it
 * `createTradeBaseAmount`, which is what actually goes to `POST /otc/trades`.
 * Sending the amount computed from the price the card showed at submit would
 * buy a different quantity than the sheet displays.
 *
 * On a sell the pay side already IS the base amount, so the payload is
 * unchanged and only the quote-currency payout moves.
 */
function deriveAmountsFromQuote(
  details: TradeDetails,
  quote: OTCQuoteOutputDTOV1
): { receiveAmount: string; createTradeBaseAmount: string } | null {
  const payPlain = parseAmountInput(details.payAmount.replace(/,/g, ""));
  if (!payPlain) return null;

  let pay: ReturnType<typeof decimalize>;
  let price: ReturnType<typeof decimalize>;
  try {
    pay = decimalize(payPlain);
    price = decimalize(quote.applied_price);
  } catch {
    return null;
  }
  if (pay.lte(0) || price.lte(0)) return null;

  const isBuy = details.mode === "buy";
  const receiveDecimals = isBuy
    ? details.baseAmountDecimals
    : details.quoteAmountDecimals;
  const receive = isBuy ? pay.div(price) : pay.mul(price);
  const receiveAmount = formatIrt(receive.toFixed(receiveDecimals), {
    maximumFractionDigits: receiveDecimals,
  });

  return {
    receiveAmount,
    createTradeBaseAmount: isBuy
      ? parseAmountInput(receiveAmount)
      : parseAmountInput(details.payAmount),
  };
}

function TradeConfirmModalContent({
  details,
  derived,
  onConfirm,
  isSubmitting,
  quote,
  isQuoteLoading,
}: {
  details: TradeDetails;
  /** Amounts re-derived against `quote`; null until the first quote lands. */
  derived: ReturnType<typeof deriveAmountsFromQuote>;
  onConfirm: () => void;
  isSubmitting: boolean;
  quote: OTCQuoteOutputDTOV1 | null;
  isQuoteLoading: boolean;
}) {
  const isBuy = details.mode === "buy";
  const offline = useOfflineGate();
  const applied = quote
    ? quote.quote_currency.code === "IRR"
      ? decimalize(quote.applied_price).div(10).toFixed(0)
      : decimalize(quote.applied_price)
    : null;
  const baseLabel = displayCurrencyCode(
    quote?.base_currency.code ?? details.baseCurrency
  );
  const quoteLabel = displayCurrencyCode(
    quote?.quote_currency.code ?? details.quoteCurrency
  );
  const unitLine =
    applied && quote
      ? `1 ${baseLabel} ≈ ${formatIrt(applied.toString(), { maximumFractionDigits: 18 })} ${quoteLabel}`
      : null;

  const payDisplay = `${formatIrt(parseAmountInput(details.payAmount), { maximumFractionDigits: 18 })} ${displayCurrencyCode(details.payCurrency)}`;
  // Follows the card's live quote, which keeps refetching while the sheet is open.
  const receiveAmount = derived?.receiveAmount ?? details.receiveAmount;
  const recvDisplay = `${formatIrt(parseAmountInput(receiveAmount), { maximumFractionDigits: 18 })} ${displayCurrencyCode(details.receiveCurrency)}`;

  // Amounts come from `details`, but they are only trustworthy once the
  // re-quote for this confirmation lands — until then they are placeholders.
  const amountsReady = !isQuoteLoading && Boolean(quote);

  const payLogoUrl = isBuy
    ? quote?.quote_currency.logo_url
    : quote?.base_currency.logo_url;
  const recvLogoUrl = isBuy
    ? quote?.base_currency.logo_url
    : quote?.quote_currency.logo_url;
  const payLogoAlt = isBuy
    ? (quote?.quote_currency.code ?? details.payCurrency)
    : (quote?.base_currency.code ?? details.payCurrency);
  const recvLogoAlt = isBuy
    ? (quote?.base_currency.code ?? details.receiveCurrency)
    : (quote?.quote_currency.code ?? details.receiveCurrency);

  return (
    <div
      className="flex flex-col gap-4 pb-6"
      dir="rtl"
      aria-busy={!amountsReady || !unitLine}
    >
      <div className="flex w-full items-center justify-center gap-2 pt-2">
        <div className="flex min-h-[120px] flex-1 flex-col items-center justify-center gap-2 rounded-2xl bg-primary-foreground px-2 py-3">
          <RemoteLogoImage
            className="size-8"
            src={payLogoUrl}
            alt={payLogoAlt}
            size={32}
            fallbackText={payLogoAlt}
          />
          {amountsReady ? (
            <span
              dir="ltr"
              className="px-1 text-center text-sm leading-tight font-bold text-foreground"
            >
              {payDisplay}
            </span>
          ) : (
            <Skeleton announce={false} className="my-0.5 h-4 w-24" />
          )}
          <span className="text-xs font-semibold text-muted-foreground">
            پرداختی
          </span>
        </div>

        <div className="absolute flex size-10 shrink-0 items-center justify-center rounded-full bg-muted">
          <ArrowLeft className="size-4 text-muted-foreground" />
        </div>

        <div className="flex min-h-[120px] flex-1 flex-col items-center justify-center gap-2 rounded-2xl bg-primary-foreground px-2 py-3">
          <RemoteLogoImage
            className="size-8"
            src={recvLogoUrl}
            alt={recvLogoAlt}
            size={32}
            fallbackText={recvLogoAlt}
          />
          {amountsReady ? (
            <span
              dir="ltr"
              className="px-1 text-center text-sm leading-tight font-bold text-foreground"
            >
              {recvDisplay}
            </span>
          ) : (
            <Skeleton announce={false} className="my-0.5 h-4 w-24" />
          )}
          <span className="text-xs font-semibold text-muted-foreground">
            دریافتی
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <span>قیمت واحد</span>
        </div>
        {isQuoteLoading || !unitLine ? (
          <Skeleton announce={false} className="my-0.5 h-3 w-40 max-w-[55%]" />
        ) : (
          <span dir="ltr" className="max-w-[55%] text-end wrap-break-word">
            {unitLine}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Button
          className="h-12"
          onClick={onConfirm}
          disabled={
            isSubmitting || isQuoteLoading || !quote || offline.isOffline
          }
          data-attr="trade-confirm-sheet-btn-confirm-trade"
          id="trade-confirm-sheet-btn-confirm-trade"
        >
          {isSubmitting && <Loader2 className="ms-1 size-4 animate-spin" />}
          {isBuy ? "تایید و خرید" : "تایید و فروش"}
        </Button>
        {offline.notice}
        <p className="text-center text-xs text-muted-foreground">
          کارمزد معامله آنی در ناربیت همیشه صفر است.
        </p>
      </div>
    </div>
  );
}

function LimitConfirmLeg({
  logoUrl,
  code,
  amount,
  label,
}: {
  logoUrl?: string;
  code: string;
  amount: string;
  label: string;
}) {
  const displayCode = displayCurrencyCode(code);
  return (
    <div className="flex min-h-[120px] flex-1 flex-col items-center justify-center gap-2 rounded-2xl bg-primary-foreground px-2 py-3">
      <RemoteLogoImage
        className="size-8"
        src={logoUrl}
        alt={displayCode}
        size={32}
        fallbackText={displayCode}
      />
      <span
        dir="ltr"
        className="px-1 text-center text-sm leading-tight font-bold text-foreground"
      >
        {`${formatIrt(parseAmountInput(amount), { maximumFractionDigits: 18 })} ${displayCode}`}
      </span>
      <span className="text-xs font-semibold text-muted-foreground">
        {label}
      </span>
    </div>
  );
}

function LimitConfirmModalContent({
  details,
  onConfirm,
  isSubmitting,
}: {
  details: LimitOrderDetails;
  onConfirm: () => void;
  isSubmitting: boolean;
}) {
  const offline = useOfflineGate();
  return (
    <div className="flex flex-col gap-4 pb-6" dir="rtl">
      <div className="flex w-full items-center justify-center gap-2 pt-2">
        <LimitConfirmLeg
          logoUrl={details.payLogoUrl}
          code={details.payCurrency}
          amount={details.payAmount}
          label="پرداختی"
        />
        <div className="absolute flex size-10 shrink-0 items-center justify-center rounded-full bg-muted">
          <ArrowLeft className="size-4 text-muted-foreground" />
        </div>
        <LimitConfirmLeg
          logoUrl={details.receiveLogoUrl}
          code={details.receiveCurrency}
          amount={details.receiveAmount}
          label="دریافتی"
        />
      </div>

      <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span>قیمت واحد</span>
        <span dir="ltr" className="max-w-[55%] text-end wrap-break-word">
          {`1 ${displayCurrencyCode(details.baseCurrency)} ≈ ${formatIrt(details.limitPrice, { maximumFractionDigits: 18 })} ${displayCurrencyCode(details.quoteCurrency)}`}
        </span>
      </div>
      {details.lifetimeDays > 0 && (
        <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <span>انقضا پس از</span>
          <span>{`${formatIrt(String(details.lifetimeDays))} روز`}</span>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <Button
          className="h-12"
          onClick={onConfirm}
          disabled={isSubmitting || offline.isOffline}
          data-attr="trade-limit-confirm-sheet-btn-confirm-order"
          id="trade-limit-confirm-sheet-btn-confirm-order"
        >
          {isSubmitting && <Loader2 className="ms-1 size-4 animate-spin" />}
          {details.mode === "buy" ? "تایید و خرید" : "تایید و فروش"}
        </Button>
        {offline.notice}
        <p className="text-center text-xs text-muted-foreground">
          کارمزد معامله قیمت ثابت در ناربیت همیشه صفر است.
        </p>
      </div>
    </div>
  );
}

/**
 * Quote freshness ring + rate line.
 *
 * Isolated (and memoized) because the countdown ticks once per second — left
 * inline it re-rendered the whole trade card, and every `formatIrt` /
 * `decimalize` call in it, on every tick.
 */
const QuoteRateRow = React.memo(function QuoteRateRow({
  isLoading,
  quoteUpdatedAt,
  rateLabel,
}: {
  isLoading: boolean;
  /** `dataUpdatedAt` of the quote query; 0 until the first success. */
  quoteUpdatedAt: number;
  rateLabel: string;
}) {
  const { remaining, start } = useCountdown();

  useEffect(() => {
    if (!quoteUpdatedAt) return;
    start(QUOTE_COUNTDOWN_SECONDS);
  }, [quoteUpdatedAt, start]);

  const elapsedPercent =
    ((QUOTE_COUNTDOWN_SECONDS - remaining) / QUOTE_COUNTDOWN_SECONDS) * 100;

  return (
    <div className="flex items-center justify-between text-xs">
      <div className="flex items-center gap-1.5 text-muted-foreground">
        {isLoading ? (
          <Skeleton className="h-3 w-3 rounded-full" />
        ) : (
          <CircularProgress
            value={elapsedPercent}
            size={12}
            showLabel={false}
            className="pointer-events-none h-3 w-3 bg-transparent!"
            trackClassName="stroke-transparent!"
            strokeWidth={1}
            progressClassName="stroke-muted-foreground"
          />
        )}
        <span>قیمت تقریبی</span>
      </div>
      <span dir="ltr" className="text-end text-muted-foreground">
        {rateLabel}
      </span>
    </div>
  );
});

function useTradeState(userUuid: string) {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const preferredBase = normalizeTradeCurrencyCode(
    searchParams.get("base") ?? ""
  );
  const preferredQuote = normalizeTradeCurrencyCode(
    searchParams.get("quote") ?? ""
  );
  const preferredSide = parseTradeSide(searchParams.get(TRADE_SIDE_PARAM));
  const preferredOrderType = parseTradeOrderType(
    searchParams.get(TRADE_ORDER_TYPE_PARAM)
  );

  // Pending local picks (from picker) until the URL catches up.
  const pendingBaseRef = useRef<string | null>(null);
  const pendingQuoteRef = useRef<string | null>(null);
  const pendingSideRef = useRef<TradeSide | null>(null);
  // Avoid duplicate toasts when Strict Mode / effect re-runs before URL rewrites.
  const toastedMissingBaseRef = useRef<string | null>(null);

  const { data: basesRes, isLoading: basesLoading } =
    useOtcSearchBaseCurrencies(userUuid, OTC_DEFAULT_BASE_PARAMS, {
      query: {
        queryKey: getOtcSearchBaseCurrenciesQueryKey(
          userUuid,
          OTC_DEFAULT_BASE_PARAMS
        ),
        enabled: Boolean(userUuid),
      },
    });

  const baseCurrencies = useMemo((): OTCBaseCurrencyOutputDTOV1[] => {
    if (!basesRes || (basesRes as { status: number }).status !== 200) return [];
    return (basesRes as { data: { bases: OTCBaseCurrencyOutputDTOV1[] } }).data
      .bases;
  }, [basesRes]);

  const preferredMissingFromPage1 = Boolean(
    preferredBase &&
    baseCurrencies.length > 0 &&
    !baseCurrencies.some((base) =>
      sameTradeCurrencyCode(base.currency.code, preferredBase)
    )
  );

  const deepLinkParams = {
    search: preferredBase || undefined,
    page: 1,
    page_size: 20,
  } as const;

  const {
    data: deepLinkRes,
    isLoading: deepLinkLoading,
    isFetching: deepLinkFetching,
  } = useOtcSearchBaseCurrencies(userUuid, deepLinkParams, {
    query: {
      queryKey: getOtcSearchBaseCurrenciesQueryKey(userUuid, deepLinkParams),
      enabled: Boolean(userUuid && preferredMissingFromPage1),
    },
  });

  const deepLinkBases = useMemo((): OTCBaseCurrencyOutputDTOV1[] => {
    if (!deepLinkRes || (deepLinkRes as { status: number }).status !== 200) {
      return [];
    }
    return (deepLinkRes as { data: { bases: OTCBaseCurrencyOutputDTOV1[] } })
      .data.bases;
  }, [deepLinkRes]);

  const knownBaseCurrencies = useMemo((): OTCBaseCurrencyOutputDTOV1[] => {
    if (!deepLinkBases.length) return baseCurrencies;
    const seen = new Set(
      baseCurrencies.map((b) => b.currency.code.toUpperCase())
    );
    const merged = [...baseCurrencies];
    for (const base of deepLinkBases) {
      const key = base.currency.code.toUpperCase();
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(base);
      }
    }
    return merged;
  }, [baseCurrencies, deepLinkBases]);

  const [baseCurrency, setBaseCurrencyState] = useState("");
  const [quoteCurrency, setQuoteCurrencyState] = useState("");

  useEffect(() => {
    if (!baseCurrencies.length) return;

    const preferredMatch = preferredBase
      ? knownBaseCurrencies.find((base) =>
          sameTradeCurrencyCode(base.currency.code, preferredBase)
        )
      : undefined;

    if (preferredBase) {
      if (
        pendingBaseRef.current &&
        sameTradeCurrencyCode(preferredBase, pendingBaseRef.current)
      ) {
        pendingBaseRef.current = null;
      }

      if (
        pendingBaseRef.current &&
        sameTradeCurrencyCode(baseCurrency, pendingBaseRef.current) &&
        !sameTradeCurrencyCode(preferredBase, pendingBaseRef.current)
      ) {
        return;
      }

      if (preferredMatch) {
        const next = preferredMatch.currency.code;
        if (!sameTradeCurrencyCode(baseCurrency, next)) {
          queueMicrotask(() => setBaseCurrencyState(next));
        }
        return;
      }

      // Preferred base not on page 1 — wait for targeted search before toasting.
      if (preferredMissingFromPage1 && (deepLinkLoading || deepLinkFetching)) {
        return;
      }

      // Invalid / unknown base in query — fall back to first market and let URL sync rewrite params.
      const next = baseCurrencies[0].currency.code;
      if (toastedMissingBaseRef.current !== preferredBase) {
        toastedMissingBaseRef.current = preferredBase;
        toast.error("بازار مورد نظر موجود نمیباشد");
      }
      if (!sameTradeCurrencyCode(baseCurrency, next)) {
        queueMicrotask(() => setBaseCurrencyState(next));
      }
      return;
    }

    if (
      baseCurrency &&
      knownBaseCurrencies.some((base) =>
        sameTradeCurrencyCode(base.currency.code, baseCurrency)
      )
    ) {
      return;
    }

    // Keep a locally selected base even if it is outside the first page.
    if (baseCurrency && pendingBaseRef.current) {
      return;
    }

    queueMicrotask(() => setBaseCurrencyState(baseCurrencies[0].currency.code));
  }, [
    baseCurrencies,
    baseCurrency,
    preferredBase,
    knownBaseCurrencies,
    preferredMissingFromPage1,
    deepLinkLoading,
    deepLinkFetching,
  ]);
  const baseCurrencyType = useMemo(
    () => toCurrencyType(baseCurrency),
    [baseCurrency]
  );

  const { data: quotesRes, isLoading: quotesLoading } =
    useOtcListQuotesForBaseNormalized(userUuid, baseCurrencyType, {
      query: {
        queryKey: getOtcListQuotesForBaseQueryKey(userUuid, baseCurrencyType),
        enabled: Boolean(userUuid && baseCurrency),
      },
    });

  const quoteCurrencies = useMemo((): OTCQuoteForBaseOutputDTOV1[] => {
    if (!quotesRes || (quotesRes as { status: number }).status !== 200)
      return [];
    return (quotesRes as { data: { quotes: OTCQuoteForBaseOutputDTOV1[] } })
      .data.quotes;
  }, [quotesRes]);

  useEffect(() => {
    if (!quoteCurrencies.length) {
      // Keep prior quote while the new base's quotes are still loading — clearing
      // here thrash-triggers URL sync with an empty quote.
      if (quotesLoading) return;
      queueMicrotask(() => setQuoteCurrencyState(""));
      return;
    }

    const preferredMatch = preferredQuote
      ? quoteCurrencies.find((q) =>
          sameTradeCurrencyCode(q.quote_currency.code, preferredQuote)
        )
      : undefined;

    if (preferredQuote) {
      if (
        pendingQuoteRef.current &&
        sameTradeCurrencyCode(preferredQuote, pendingQuoteRef.current)
      ) {
        pendingQuoteRef.current = null;
      }

      if (
        pendingQuoteRef.current &&
        sameTradeCurrencyCode(quoteCurrency, pendingQuoteRef.current) &&
        !sameTradeCurrencyCode(preferredQuote, pendingQuoteRef.current)
      ) {
        return;
      }

      if (preferredMatch) {
        const next = preferredMatch.quote_currency.code;
        if (!sameTradeCurrencyCode(quoteCurrency, next)) {
          queueMicrotask(() => setQuoteCurrencyState(next));
        }
        return;
      }

      // Preferred quote not offered for this base — fall through to first.
    }

    if (
      quoteCurrency &&
      quoteCurrencies.some((q) =>
        sameTradeCurrencyCode(q.quote_currency.code, quoteCurrency)
      )
    ) {
      return;
    }

    const sorted = [...quoteCurrencies].sort(
      (a, b) => (a.display_position ?? 0) - (b.display_position ?? 0)
    );
    queueMicrotask(() => setQuoteCurrencyState(sorted[0].quote_currency.code));
  }, [quoteCurrencies, quoteCurrency, preferredQuote, quotesLoading]);

  // Keep selected market in the URL. Compare + write normalized codes so
  // TMN (API) vs IRR (query) cannot ping-pong router.replace forever.
  useEffect(() => {
    if (!baseCurrency || !quoteCurrency) return;

    const urlBase = searchParams.get("base") ?? "";
    const urlQuote = searchParams.get("quote") ?? "";
    const writeBase = pendingBaseRef.current ?? baseCurrency;
    const writeQuote = pendingQuoteRef.current ?? quoteCurrency;
    if (
      sameTradeCurrencyCode(urlBase, writeBase) &&
      sameTradeCurrencyCode(urlQuote, writeQuote)
    ) {
      return;
    }

    // Incoming deep-link (markets / wallet) owns the URL until local state
    // catches up. Leftover pair from a restored /trade island must not
    // router.replace over the new query — that USDT↔IRR fight is the loop.
    const urlHasPair = Boolean(urlBase && urlQuote);
    const localPick = Boolean(
      pendingBaseRef.current || pendingQuoteRef.current
    );
    if (urlHasPair && !localPick) {
      return;
    }

    replaceTradeSearchParams((params) => {
      params.set("base", normalizeTradeCurrencyCode(writeBase));
      params.set("quote", normalizeTradeCurrencyCode(writeQuote));
    });
  }, [baseCurrency, quoteCurrency, searchParams]);

  const setBaseCurrency = useCallback((code: string) => {
    pendingBaseRef.current = code;
    setBaseCurrencyState(code);
  }, []);

  const setQuoteCurrency = useCallback((code: string) => {
    pendingQuoteRef.current = code;
    setQuoteCurrencyState(code);
  }, []);

  // Buy/sell lives in `?side=` so switching markets (which can remount the
  // card) or reloading keeps the side the user actually picked.
  const [mode, setModeState] = useState<TradeSide>(preferredSide);

  useEffect(() => {
    if (pendingSideRef.current) {
      // Ignore the stale param until our own history write lands.
      if (pendingSideRef.current === preferredSide) {
        pendingSideRef.current = null;
      }
      return;
    }
    setModeState(preferredSide);
  }, [preferredSide]);

  const setMode = useCallback((next: TradeSide) => {
    pendingSideRef.current = next;
    setModeState(next);
    replaceTradeSearchParams((params) => params.set(TRADE_SIDE_PARAM, next));
  }, []);

  // The default market: the first base and its first quote. The quote comes
  // from the quotes list already in hand (or cached), so the pair moves in one
  // step — never through an empty quote that disables the pair's queries and
  // aborts their in-flight requests. Unknown quotes leave it to the quote
  // effect above.
  const pickDefaultMarket = useCallback((): { base: string; quote: string } => {
    const base = baseCurrencies[0]?.currency.code ?? "";
    if (!base) return { base: "", quote: "" };
    let quotes: OTCQuoteForBaseOutputDTOV1[] = [];
    if (sameTradeCurrencyCode(base, baseCurrency)) {
      quotes = quoteCurrencies;
    } else {
      const cached = queryClient.getQueryData<
        Parameters<typeof normalizeOtcListQuotesForBaseResponse>[0]
      >(getOtcListQuotesForBaseQueryKey(userUuid, toCurrencyType(base)));
      if (cached?.status === 200) {
        quotes = normalizeOtcListQuotesForBaseResponse(cached).data.quotes;
      }
    }
    const first = [...quotes].sort(
      (a, b) => (a.display_position ?? 0) - (b.display_position ?? 0)
    )[0];
    return { base, quote: first?.quote_currency.code ?? "" };
  }, [baseCurrencies, baseCurrency, quoteCurrencies, queryClient, userUuid]);

  // A type switch that cannot keep its market opens the default one on the buy
  // side. Setting a value it already holds is a no-op, so a switch on the
  // default market sends no request at all.
  const resetMarketAndSide = useCallback(() => {
    const next = pickDefaultMarket();
    setBaseCurrencyState(next.base);
    setQuoteCurrencyState(next.quote);
    setModeState("buy");
    return next;
  }, [pickDefaultMarket]);

  // Same as the side: `?type=` survives a reload.
  const [orderType, setOrderTypeState] =
    useState<TradeOrderType>(preferredOrderType);
  // A type change from outside the card (header / bottom nav write `?type=`)
  // is applied during render, not in an effect, so the pair, side and type
  // change in one render and the queries switch keys once.
  const [seenOrderType, setSeenOrderType] = useState(preferredOrderType);
  if (seenOrderType !== preferredOrderType) {
    setSeenOrderType(preferredOrderType);
    // The card's own switch has already applied it.
    if (preferredOrderType !== orderType) {
      setOrderTypeState(preferredOrderType);
      // A link that names its own pair (wallet, markets) keeps that market.
      if (!searchParams.get("base")) resetMarketAndSide();
    }
  }

  // The card's own type switch. The card knows whether the current pair takes
  // the new type (`keepMarket`); when it does, pair and side stay, their
  // queries keep their keys and nothing refetches. Otherwise the default
  // market opens, as it does for the header and bottom nav.
  const setOrderType = useCallback(
    (next: TradeOrderType, keepMarket: boolean) => {
      if (next === orderType) return;
      setOrderTypeState(next);
      if (keepMarket) {
        replaceTradeSearchParams((params) =>
          params.set(TRADE_ORDER_TYPE_PARAM, next)
        );
        return;
      }
      pendingSideRef.current = null;
      const market = resetMarketAndSide();
      // Held as pending picks: until `useSearchParams` sees the history write
      // below, the base/quote effects still read the old pair and would put it
      // back for a render, firing (and aborting) its requests.
      pendingBaseRef.current = market.base || null;
      pendingQuoteRef.current = market.quote || null;
      replaceTradeSearchParams((params) => {
        params.set(TRADE_ORDER_TYPE_PARAM, next);
        params.delete(TRADE_SIDE_PARAM);
        if (market.base && market.quote) {
          params.set("base", normalizeTradeCurrencyCode(market.base));
          params.set("quote", normalizeTradeCurrencyCode(market.quote));
        } else {
          params.delete("base");
          params.delete("quote");
        }
      });
    },
    [orderType, resetMarketAndSide]
  );

  const quoteOptions = useMemo(() => {
    const sorted = [...quoteCurrencies].sort(
      (a, b) => (a.display_position ?? 0) - (b.display_position ?? 0)
    );
    return sorted.map((q) => q);
  }, [quoteCurrencies]);

  const quotesBaseCurrency = useMemo(() => {
    if (!quotesRes || (quotesRes as { status: number }).status !== 200) {
      return null;
    }
    return (
      quotesRes as {
        data: { base_currency: OTCBaseCurrencyOutputDTOV1["currency"] };
      }
    ).data.base_currency;
  }, [quotesRes]);

  return {
    basesLoading,
    quotesLoading,
    mode,
    setMode,
    orderType,
    setOrderType,
    baseCurrency,
    setBaseCurrency,
    quoteCurrency,
    setQuoteCurrency,
    knownBaseCurrencies,
    quotesBaseCurrency,
    hasBaseMarkets: baseCurrencies.length > 0,
    quoteOptions,
  };
}

function SimpleTradeCard({
  onSubmit,
  onSubmitLimit,
  onLiveQuote,
  onPairChange,
  userUuid,
}: {
  onSubmit: (details: TradeDetails) => void;
  onSubmitLimit: (details: LimitOrderDetails) => void;
  /** Latest card quote; the confirm sheet reads this instead of re-fetching. */
  onLiveQuote?: (quote: OTCQuoteOutputDTOV1 | null) => void;
  /** Selected pair and side; the desktop price chart beside the card follows it. */
  onPairChange?: (pair: ChartPair) => void;
  userUuid: string;
}) {
  const isBalanceVisible = useBalanceVisibility(
    (state) => state.isBalanceVisible
  );
  const {
    basesLoading,
    quotesLoading,
    mode,
    setMode,
    orderType,
    setOrderType,
    baseCurrency,
    setBaseCurrency,
    quoteCurrency,
    setQuoteCurrency,
    knownBaseCurrencies,
    quotesBaseCurrency,
    hasBaseMarkets,
    quoteOptions,
  } = useTradeState(userUuid);
  const isLimit = orderType === "limit";

  const [chartOpen, setChartOpen] = useState(false);
  const [typeSheetOpen, setTypeSheetOpen] = useState(false);
  const [picker, setPicker] = useState<null | "base" | "quote">(null);
  const [percent, setPercent] = useState(0);
  const [payAmount, setPayAmount] = useState("");
  const [receiveAmount, setReceiveAmount] = useState("");
  const [limitPrice, setLimitPrice] = useState("");
  // Pair and side the limit price was last pre-filled for. State, not a ref:
  // every reset below clears it together with the price, so the pre-fill
  // comes back even when the reset happened while the page was hidden (a
  // cached /trade behind a result page) and no effect ran.
  const [prefilledKey, setPrefilledKey] = useState<string | null>(null);
  // The type also changes from outside the card (the header and bottom nav write
  // `?type=`), so the form resets on the change itself rather than in the card
  // header's handler.
  const [amountsOrderType, setAmountsOrderType] = useState(orderType);
  if (amountsOrderType !== orderType) {
    setAmountsOrderType(orderType);
    setPayAmount("");
    setReceiveAmount("");
    setLimitPrice("");
    setPrefilledKey(null);
    setPercent(0);
  }
  // A new pair (picker or an incoming wallet/markets link) starts from an
  // empty form; the limit price pre-fills again for the new pair.
  const pairKey = `${baseCurrency}-${quoteCurrency}`;
  const [amountsPairKey, setAmountsPairKey] = useState(pairKey);
  if (amountsPairKey !== pairKey) {
    setAmountsPairKey(pairKey);
    setPayAmount("");
    setReceiveAmount("");
    setLimitPrice("");
    setPrefilledKey(null);
    setPercent(0);
  }
  const [favoritePendingCode, setFavoritePendingCode] = useState<string | null>(
    null
  );
  const queryClient = useQueryClient();
  const addFavoriteMut = useOtcAddFavoriteCurrency();
  const removeFavoriteMut = useOtcRemoveFavoriteCurrency();

  // Start every visit to /trade from an empty form. Returning from the trade
  // result page (or any back-navigation the router restores) must not re-open
  // the previous amounts against a quote that has since been spent.
  useEffect(() => {
    // queueMicrotask, not a bare setState: the eslint react-hooks rule (and the
    // compiler behind it) rejects synchronous setState in an effect body.
    queueMicrotask(() => {
      setPayAmount("");
      setReceiveAmount("");
      setPercent(0);
      setPicker(null);
    });
  }, []);

  const quotePickerOptions = useMemo(
    () => quoteOptions.map((q) => q),
    [quoteOptions]
  );
  const selectedPairDetails = useMemo(
    () => quoteOptions.find((q) => q.quote_currency.code === quoteCurrency),
    [quoteOptions, quoteCurrency]
  );
  const quoteAmountDecimals = useMemo(
    () => getTickSizeDecimals(selectedPairDetails?.quote_amount_tick_size),
    [selectedPairDetails]
  );

  const side: TradeSideType =
    mode === "buy" ? TradeSideType.BUY : TradeSideType.SELL;

  const baseCt: CurrencyType = toCurrencyType(baseCurrency);
  const quoteCt: CurrencyType = toCurrencyType(quoteCurrency);

  const quoteQuery = useOtcGetQuoteNormalized(
    userUuid,
    baseCt,
    quoteCt,
    { side },
    {
      query: {
        queryKey: getOtcGetQuoteQueryKey(userUuid, baseCt, quoteCt, { side }),
        enabled: Boolean(userUuid && baseCurrency && quoteCurrency),
        refetchInterval: (q: Query) => {
          const d = q.state.data as
            | { data?: { price_validity_seconds?: number }; status: number }
            | undefined;
          if (!d || d.status !== 200 || !d.data?.price_validity_seconds) {
            return 25_000;
          }
          const s = d.data.price_validity_seconds;
          if (s <= 0) return 25_000;
          return Math.max(2_000, s * 1000 - 1_000);
        },
      },
    }
  );

  const qData = quoteQuery.data;
  const quote = useMemo(
    () =>
      qData && (qData as { status: number }).status === 200
        ? (qData as { data: OTCQuoteOutputDTOV1 }).data
        : undefined,
    [qData]
  );

  // Fetched once in market mode so switching to limit shows its bounds at once
  // and the in-card switch can tell whether this market takes limit orders.
  // Only the limit form polls it, to keep the applied price and the open
  // orders count fresh.
  const limitParamsQuery = useOtcGetLimitOrderParamsNormalized(
    userUuid,
    baseCt,
    quoteCt,
    { side },
    {
      query: {
        queryKey: getOtcGetLimitOrderParamsQueryKey(userUuid, baseCt, quoteCt, {
          side,
        }),
        enabled: Boolean(userUuid && baseCurrency && quoteCurrency),
        refetchInterval: isLimit ? LIMIT_PARAMS_REFETCH_MS : false,
        // Also fetched for the market form, where its failure means nothing;
        // the limit form reports it in its own alert.
        meta: SUPPRESS_QUERY_ERROR_TOAST.query.meta,
      },
    }
  );
  const limitParams =
    limitParamsQuery.data?.status === 200
      ? limitParamsQuery.data.data
      : undefined;
  // The market is up but takes no limit orders.
  const limitOffForMarket =
    limitParams != null && !limitParams.is_limit_order_enabled;
  // Off for limit orders, or the params call refused the market (e.g.
  // OTC_MARKET_INACTIVE).
  const limitOrderDisabled =
    limitOffForMarket ||
    limitParamsQuery.isError ||
    (limitParamsQuery.data != null && limitParamsQuery.data.status !== 200);

  // A limit order's quantity steps by the params' tick; until they load, and
  // for market orders, the quotes list's tick applies.
  const baseAmountTickSize =
    isLimit && limitParams
      ? limitParams.base_amount_tick_size
      : selectedPairDetails?.base_amount_tick_size;
  const baseAmountDecimals = useMemo(
    () => getTickSizeDecimals(baseAmountTickSize),
    [baseAmountTickSize]
  );
  const payAmountDecimals =
    mode === "buy" ? quoteAmountDecimals : baseAmountDecimals;
  const receiveAmountDecimals =
    mode === "buy" ? baseAmountDecimals : quoteAmountDecimals;

  // The backend's price tick when known. Before it loads, the market tick sizes
  // describe amounts, and a cheap coin's price is finer than them; the live
  // price's own scale keeps a typed price intact.
  const limitPriceDecimals = useMemo(
    () =>
      limitParams
        ? getTickSizeDecimals(limitParams.price_tick_size)
        : Math.max(
            quoteAmountDecimals,
            quote ? decimalize(quote.market_price).decimalPlaces() : 0
          ),
    [limitParams, quote, quoteAmountDecimals]
  );
  // A limit order starts from the price the limit-order params apply to this
  // market and side, not from the market quote. That price itself would fill
  // at once, so the bounds sit a tick past it (below for a buy, above for a
  // sell); the pre-fill takes the nearest price inside them.
  const appliedPriceLabel = useMemo(() => {
    if (!limitParams) return "";
    const { min_limit_price: min, max_limit_price: max } = limitParams;
    let price = decimalize(limitParams.current_applied_price);
    if (max != null && price.gt(max)) price = decimalize(max);
    if (min != null && price.lt(min)) price = decimalize(min);
    return formatIrt(price.toFixed(), {
      maximumFractionDigits: limitPriceDecimals,
    });
  }, [limitParams, limitPriceDecimals]);

  // Pre-fill once per pair and side. Later params refreshes must not overwrite
  // a price the user typed. Leaving limit clears the price, so returning to it
  // pre-fills again. Applied during render, like the resets above, so it
  // cannot miss a reset.
  const prefillKey = `${baseCurrency}-${quoteCurrency}-${side}`;
  if (isLimit && appliedPriceLabel && prefilledKey !== prefillKey) {
    setPrefilledKey(prefillKey);
    setLimitPrice(appliedPriceLabel);
  }

  const { data: openOrdersRes } = useOtcSearchTrades(
    userUuid,
    OPEN_ORDERS_PARAMS,
    {
      query: {
        queryKey: getOtcSearchTradesQueryKey(userUuid, OPEN_ORDERS_PARAMS),
        enabled: Boolean(userUuid),
      },
    }
  );
  const hasOpenOrders =
    openOrdersRes?.status === 200 && openOrdersRes.data.total > 0;

  const noQuotes =
    Boolean(baseCurrency) && !quotesLoading && quoteOptions.length === 0;
  const quoteError = quoteQuery.isError || (qData != null && !quote);
  // The selected market refuses limit orders. Market orders have no such flag
  // and keep their own quote handling. The form stays editable; the alert
  // explains why submit is off.
  const marketDisabled = isLimit && limitOrderDisabled;

  // The in-card type switch stays on the current market when that market takes
  // the new type. The answer is already in the card for both directions — the
  // limit params and the live quote load for the pair in either mode — so the
  // switch requests nothing to decide. An answer still loading keeps the
  // market; the form then reports a refusal the way it does for any market.
  const selectOrderType = (next: TradeOrderType) => {
    const hasPair = Boolean(baseCurrency && quoteCurrency);
    const takesNext =
      next === "limit" ? !limitOrderDisabled : !quoteError && !noQuotes;
    const keepMarket = hasPair && takesNext;
    setOrderType(next, keepMarket);
    // Market mode loads the params once and does not poll them; refresh a
    // stale answer now instead of waiting a full interval.
    if (
      keepMarket &&
      next === "limit" &&
      Date.now() - limitParamsQuery.dataUpdatedAt > LIMIT_PARAMS_REFETCH_MS
    ) {
      void limitParamsQuery.refetch();
    }
  };

  useEffect(() => {
    onPairChange?.({
      base: baseCurrency,
      quote: quoteCurrency,
      side,
      noQuotes,
      quoteError,
    });
  }, [baseCurrency, quoteCurrency, side, noQuotes, quoteError, onPairChange]);

  // Confirm sheet displays this same quote. Pushing it up means a card
  // refetch updates price/amounts in the open sheet with no extra request.
  const quoteUpdatedAt = quoteQuery.isSuccess ? quoteQuery.dataUpdatedAt : 0;
  useEffect(() => {
    if (!quote) return;
    onLiveQuote?.(quote);
  }, [quote, onLiveQuote]);

  // Quote limits are denominated in the currencies themselves, so they render
  // at the currency `precision`, not the market tick sizes. `normalizeOtcQuote`
  // converts IRR values to Toman and remaps the meta code to TMN but leaves
  // `precision` at its IRR value, hence the TMN guard.
  const quoteBasePrecisionDecimals = useMemo(() => {
    const cur = quote?.base_currency;
    if (!cur) return 0;
    return cur.code === "TMN" ? 0 : getTickSizeDecimals(cur.precision);
  }, [quote]);
  const quoteQuotePrecisionDecimals = useMemo(() => {
    const cur = quote?.quote_currency;
    if (!cur) return 0;
    return cur.code === "TMN" ? 0 : getTickSizeDecimals(cur.precision);
  }, [quote]);

  const payCurrencyApi = mode === "buy" ? quoteCurrency : baseCurrency;
  const receiveCurrencyApi = mode === "buy" ? baseCurrency : quoteCurrency;
  const payCur = toCurrencyType(payCurrencyApi);
  const recvCur = toCurrencyType(receiveCurrencyApi);

  const payBalQ = useLedgerGetUserBalanceNormalized(
    userUuid,
    payCur,
    AccountType.TRADE,
    {
      query: {
        queryKey: getLedgerGetUserBalanceQueryKey(
          userUuid,
          payCur,
          AccountType.TRADE
        ),
        enabled: Boolean(userUuid && payCurrencyApi),
      },
    }
  );
  const recvBalQ = useLedgerGetUserBalanceNormalized(
    userUuid,
    recvCur,
    AccountType.TRADE,
    {
      query: {
        queryKey: getLedgerGetUserBalanceQueryKey(
          userUuid,
          recvCur,
          AccountType.TRADE
        ),
        enabled: Boolean(userUuid && receiveCurrencyApi),
      },
    }
  );

  const payBalance = useMemo(() => {
    const d = payBalQ.data;
    if (!d || (d as { status: number }).status !== 200) {
      return decimalize(0);
    }
    return decimalize((d as { data: { available: string } }).data.available);
  }, [payBalQ.data]);

  const quotePrice = useMemo(
    () => (quote ? decimalize(quote.applied_price) : null),
    [quote]
  );
  const limitPriceValue = useMemo(
    () => parsePositiveAmount(limitPrice),
    [limitPrice]
  );
  // Every amount below derives from this: the live quote, or the fixed price.
  const price = isLimit ? limitPriceValue : quotePrice;

  const limitPriceError = useMemo(() => {
    if (!isLimit || !limitParams) return null;
    if (limitParams.open_orders_count >= limitParams.max_open_orders) {
      return `حداکثر ${formatIrt(String(limitParams.max_open_orders))} سفارش باز مجاز است.`;
    }
    if (!limitPriceValue) return null;
    const quoteCode = displayCurrencyCode(quoteCurrency);
    const num = (v: string) =>
      formatIrt(v, { maximumFractionDigits: limitPriceDecimals });
    const fmt = (v: string) => `${num(v)} ${quoteCode}`;
    const { min_limit_price: min, max_limit_price: max } = limitParams;
    // A buy fills at or under its price and a sell at or over it, so the bound
    // keeps the order from matching the current price right away.
    if (max != null && limitPriceValue.gt(decimalize(max))) {
      return `قیمت نمی‌تواند بیشتر از ${num(max)} باشد.`;
    }
    if (min != null && limitPriceValue.lt(decimalize(min))) {
      return `قیمت نمی‌تواند کمتر از ${num(min)} باشد.`;
    }
    const tick = decimalize(limitParams.price_tick_size);
    if (tick.gt(0) && !limitPriceValue.mod(tick).eq(0)) {
      return `قیمت باید مضربی از ${fmt(tick.toString())} باشد.`;
    }
    return null;
  }, [
    isLimit,
    limitParams,
    limitPriceValue,
    limitPriceDecimals,
    quoteCurrency,
  ]);

  const payFromRec = useCallback(
    (
      rec: ReturnType<typeof decimalize>,
      p: ReturnType<typeof decimalize> | null
    ) => {
      if (!p || p.lte(0)) return rec;
      if (mode === "buy") {
        return rec.mul(p);
      }
      return rec.div(p);
    },
    [mode]
  );

  const recFromPay = useCallback(
    (
      pay: ReturnType<typeof decimalize>,
      p: ReturnType<typeof decimalize> | null
    ) => {
      if (!p || p.lte(0)) return pay;
      if (mode === "buy") {
        return pay.div(p);
      }
      return pay.mul(p);
    },
    [mode]
  );

  const updateFromPay = useCallback(
    (rawPay: string) => {
      const pDec = parseAmountInput(rawPay.replace(/,/g, ""));
      const p = price;
      const isIncompleteDecimalInput =
        (payAmountDecimals > 0 && rawPay.endsWith(".")) ||
        /^0*\.?0*$/.test(rawPay);
      if (!pDec || decimalize(pDec).lte(0)) {
        if (isIncompleteDecimalInput) {
          setPayAmount(formatTypedAmount(rawPay, payAmountDecimals));
          setReceiveAmount("");
          return;
        }
        setPayAmount("");
        setReceiveAmount("");
        return;
      }
      if (isIncompleteDecimalInput) {
        setPayAmount(formatTypedAmount(rawPay, payAmountDecimals));
        const r = recFromPay(decimalize(pDec), p);
        if (!p || p.lte(0)) {
          setReceiveAmount("");
          return;
        }
        setReceiveAmount(
          formatIrt(fixReceiveAmount(r, receiveAmountDecimals, isLimit), {
            maximumFractionDigits: receiveAmountDecimals,
          })
        );
        return;
      }
      setPayAmount(formatTypedAmount(rawPay, payAmountDecimals));
      const r = recFromPay(decimalize(pDec), p);
      if (!p || p.lte(0)) {
        setReceiveAmount("");
        return;
      }
      setReceiveAmount(
        formatIrt(fixReceiveAmount(r, receiveAmountDecimals, isLimit), {
          maximumFractionDigits: receiveAmountDecimals,
        })
      );
    },
    [isLimit, payAmountDecimals, price, recFromPay, receiveAmountDecimals]
  );

  const updateFromRec = useCallback(
    (rawR: string) => {
      const rStr = parseAmountInput(rawR.replace(/,/g, ""));
      const p = price;
      const isIncompleteDecimalInput =
        (receiveAmountDecimals > 0 && rawR.endsWith(".")) ||
        /^0*\.?0*$/.test(rawR);
      if (!rStr || decimalize(rStr).lte(0)) {
        if (isIncompleteDecimalInput) {
          setReceiveAmount(formatTypedAmount(rawR, receiveAmountDecimals));
          setPayAmount("");
          return;
        }
        setReceiveAmount("");
        setPayAmount("");
        return;
      }
      if (isIncompleteDecimalInput) {
        setReceiveAmount(formatTypedAmount(rawR, receiveAmountDecimals));
        const payD = payFromRec(decimalize(rStr), p);
        if (!p || p.lte(0)) {
          setPayAmount("");
          return;
        }
        setPayAmount(
          formatIrt(payD.toFixed(payAmountDecimals), {
            maximumFractionDigits: payAmountDecimals,
          })
        );
        return;
      }
      setReceiveAmount(formatTypedAmount(rawR, receiveAmountDecimals));
      const payD = payFromRec(decimalize(rStr), p);
      if (!p || p.lte(0)) {
        setPayAmount("");
        return;
      }
      setPayAmount(
        formatIrt(payD.toFixed(payAmountDecimals), {
          maximumFractionDigits: payAmountDecimals,
        })
      );
    },
    [payFromRec, payAmountDecimals, price, receiveAmountDecimals]
  );

  // The quote refetches on its own timer (see the refetchInterval above, and the
  // countdown ring next to "قیمت تقریبی"). When a refresh moves the price, the
  // amount the user typed must stay put and the other side must follow the new
  // rate — otherwise the form keeps showing a payout computed from an expired
  // price. "پرداخت" is the anchor, "دریافت" is recomputed.
  const priceKey = price ? price.toString() : "";
  const payAmountRef = useRef(payAmount);
  useEffect(() => {
    payAmountRef.current = payAmount;
  }, [payAmount]);

  useEffect(() => {
    if (!price || price.lte(0)) {
      // A cleared fixed price leaves nothing to derive "دریافت" from.
      if (isLimit) queueMicrotask(() => setReceiveAmount(""));
      return;
    }
    const pay = parseAmountInput(payAmountRef.current.replace(/,/g, ""));
    if (!pay || decimalize(pay).lte(0)) return;
    const next = formatIrt(
      fixReceiveAmount(
        recFromPay(decimalize(pay), price),
        receiveAmountDecimals,
        isLimit
      ),
      { maximumFractionDigits: receiveAmountDecimals }
    );
    queueMicrotask(() => setReceiveAmount(next));
    // `priceKey` is the trigger: a new quote with the same applied_price must not
    // re-run this and clobber a value the user is mid-way through typing.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new priceKey may recompute the receive amount
  }, [priceKey]);

  const handleLimitPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = normalizeAmountInput(e.target.value, limitPriceDecimals);
    setLimitPrice(v ? formatTypedAmount(v, limitPriceDecimals) : "");
  };

  const handlePayAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = normalizeAmountInput(e.target.value, payAmountDecimals);
    if (!v.trim()) {
      setPayAmount("");
      setReceiveAmount("");
      setPercent(0);
      return;
    }
    updateFromPay(v);
    const pDec = parseAmountInput(v);
    const bal = payBalance;
    if (bal.gt(0) && pDec) {
      const p = Math.round((decimalize(pDec).div(bal).toNumber() || 0) * 100);
      setPercent(Math.min(100, Math.max(0, p)));
    } else {
      setPercent(0);
    }
  };

  const handleReceiveAmountChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const v = normalizeAmountInput(e.target.value, receiveAmountDecimals);
    if (!v.trim()) {
      setReceiveAmount("");
      setPayAmount("");
      setPercent(0);
      return;
    }
    updateFromRec(v);
    const pDec = parseAmountInput(v.replace(/,/g, ""));
    const p = price;
    if (p && p.gt(0) && pDec) {
      const payD = payFromRec(decimalize(pDec), p);
      const pctx = payBalance.gt(0)
        ? payD.div(payBalance).mul(100)
        : decimalize(0);
      setPercent(Math.min(100, Math.max(0, Math.round(pctx.toNumber() || 0))));
    } else {
      setPercent(0);
    }
  };

  const handlePercentChange = useCallback(
    (value: number[]) => {
      const v = value[0] ?? 0;
      setPercent(v);
      const bal = payBalance;
      // A fixed price can still be empty; "پرداخت" does not depend on it.
      if (bal.lte(0) || (!price && !isLimit)) return;
      const part = bal.mul(v).div(100);
      setPayAmount(
        formatIrt(part.toFixed(payAmountDecimals), {
          maximumFractionDigits: payAmountDecimals,
        })
      );
      setReceiveAmount(
        price
          ? formatIrt(
              fixReceiveAmount(
                recFromPay(part, price),
                receiveAmountDecimals,
                isLimit
              ),
              { maximumFractionDigits: receiveAmountDecimals }
            )
          : ""
      );
    },
    [
      isLimit,
      payAmountDecimals,
      payBalance,
      price,
      recFromPay,
      receiveAmountDecimals,
    ]
  );

  const marketValidationError = useMemo(
    () =>
      isLimit
        ? null
        : getTradeValidationError({
            price: quotePrice,
            quote,
            payAmount,
            payBalance,
            mode,
          }),
    [isLimit, quotePrice, quote, payAmount, payBalance, mode]
  );

  // The base quantity a limit order sends as `amount`.
  const limitBaseAmount = useMemo(
    () =>
      isLimit
        ? parsePositiveAmount(mode === "buy" ? receiveAmount : payAmount)
        : null,
    [isLimit, mode, payAmount, receiveAmount]
  );

  const handleToggleFavorite = useCallback(
    async (code: string, isFavorite: boolean) => {
      if (!userUuid || favoritePendingCode) return;
      setFavoritePendingCode(code);
      const currencyType = toCurrencyType(code);
      try {
        if (isFavorite) {
          await removeFavoriteMut.mutateAsync({ userUuid, currencyType });
        } else {
          await addFavoriteMut.mutateAsync({ userUuid, currencyType });
        }
        await queryClient.invalidateQueries({
          // Paramless on purpose: the base search is mounted twice with
          // different params (OTC_DEFAULT_BASE_PARAMS and deepLinkParams), and
          // React Query prefix-matches array keys, so the paramless key hits
          // both. Passing one param set would miss the other.
          queryKey: getOtcSearchBaseCurrenciesQueryKey(userUuid),
        });
      } catch {
        toast.error("به‌روزرسانی ارزهای محبوب ناموفق بود.");
      } finally {
        setFavoritePendingCode(null);
      }
    },
    [
      addFavoriteMut,
      favoritePendingCode,
      queryClient,
      removeFavoriteMut,
      userUuid,
    ]
  );

  const rateLabel =
    quotePrice && quote
      ? `1 ${displayCurrencyCode(baseCurrency)} ≈ ${formatIrt(quotePrice.toString(), { maximumFractionDigits: 18 })} ${displayCurrencyCode(quoteCurrency)}`
      : "—";

  const minmaxPlaceholderPay = useMemo(() => {
    if (!quote) return "—";
    const [minRaw, maxRaw, decimals] =
      mode === "buy"
        ? [
            quote.min_order_value,
            quote.max_order_value,
            quoteQuotePrecisionDecimals,
          ]
        : [quote.min_amount, quote.max_amount, quoteBasePrecisionDecimals];
    const min = formatQuoteLimit(minRaw, decimals, "min");
    const max = formatQuoteLimit(maxRaw, decimals, "max");
    if (min === null || max === null) return "—";
    return `${min} ~ ${max}`;
  }, [quote, mode, quoteQuotePrecisionDecimals, quoteBasePrecisionDecimals]);

  const minmaxPlaceholderReceive = useMemo(() => {
    if (!quote) return "—";
    const [minRaw, maxRaw, decimals] =
      mode === "buy"
        ? [quote.min_amount, quote.max_amount, quoteBasePrecisionDecimals]
        : [
            quote.min_order_value,
            quote.max_order_value,
            quoteQuotePrecisionDecimals,
          ];
    const min = formatQuoteLimit(minRaw, decimals, "min");
    const max = formatQuoteLimit(maxRaw, decimals, "max");
    if (min === null || max === null) return "—";
    return `${min} ~ ${max}`;
  }, [quote, mode, quoteQuotePrecisionDecimals, quoteBasePrecisionDecimals]);

  const displayPayBal = payBalance;
  const displayRecvBal = useMemo(() => {
    const d = recvBalQ.data;
    if (!d || (d as { status: number }).status !== 200) {
      return decimalize(0);
    }
    return decimalize((d as { data: { available: string } }).data.available);
  }, [recvBalQ.data]);

  const baseCurrencyDetail = useMemo(():
    | OTCBaseCurrencyOutputDTOV1
    | undefined => {
    const fromList = knownBaseCurrencies.find((b) =>
      sameTradeCurrencyCode(b.currency.code, baseCurrency)
    );
    if (fromList) return fromList;
    if (
      quotesBaseCurrency &&
      sameTradeCurrencyCode(quotesBaseCurrency.code, baseCurrency)
    ) {
      return { currency: quotesBaseCurrency, is_favorite: false };
    }
    return undefined;
  }, [knownBaseCurrencies, baseCurrency, quotesBaseCurrency]);
  const quoteCurrencyDetail = useMemo(() => {
    return quoteOptions.find((q) => q.quote_currency.code === quoteCurrency);
  }, [quoteOptions, quoteCurrency]);

  // Balance display uses the currency `precision`, not the market tick sizes.
  const baseBalanceDecimals = useMemo(() => {
    const cur = baseCurrencyDetail?.currency;
    if (!cur) return 0;
    return cur.code === "TMN" ? 0 : getTickSizeDecimals(cur.precision);
  }, [baseCurrencyDetail]);
  const quoteBalanceDecimals = useMemo(() => {
    const cur = quoteCurrencyDetail?.quote_currency;
    if (!cur) return 0;
    return cur.code === "TMN" ? 0 : getTickSizeDecimals(cur.precision);
  }, [quoteCurrencyDetail]);
  const limitAmountError = useMemo(
    () =>
      isLimit && limitParams
        ? getLimitOrderValidationError({
            mode,
            baseAmount: limitBaseAmount,
            limitPrice: limitPriceValue,
            params: limitParams,
            payBalance,
            quoteCode: displayCurrencyCode(quoteCurrency),
            quoteDecimals: quoteBalanceDecimals,
            baseDecimals: baseBalanceDecimals,
          })
        : null,
    [
      isLimit,
      limitParams,
      mode,
      limitBaseAmount,
      limitPriceValue,
      payBalance,
      quoteCurrency,
      quoteBalanceDecimals,
      baseBalanceDecimals,
    ]
  );
  const validationError = isLimit ? limitAmountError : marketValidationError;

  const payBalanceDecimals =
    mode === "buy" ? quoteBalanceDecimals : baseBalanceDecimals;
  const receiveBalanceDecimals =
    mode === "buy" ? baseBalanceDecimals : quoteBalanceDecimals;

  const quoteCurrencyLogo = useMemo(() => {
    const logoPath = quoteCurrencyDetail?.quote_currency.logo_url;
    // No local default asset exists; RemoteLogoImage falls back to initials.
    return logoPath?.startsWith("http") ? logoPath : undefined;
  }, [quoteCurrencyDetail]);

  const baseCurrencyLogo = useMemo(() => {
    const logoPath = baseCurrencyDetail?.currency.logo_url;
    return logoPath?.startsWith("http") ? logoPath : undefined;
  }, [baseCurrencyDetail]);

  const handleCTAClick = () => {
    if (
      marketDisabled ||
      validationError ||
      limitPriceError ||
      !payAmount ||
      !receiveAmount ||
      !price
    ) {
      return;
    }

    const baseAmtStr =
      mode === "buy"
        ? parseAmountInput(receiveAmount)
        : parseAmountInput(payAmount);

    if (isLimit) {
      if (!limitParams || !limitBaseAmount) return;
      onSubmitLimit({
        mode,
        // A buy blocks `amount × limit_price`, which can sit under the typed
        // pay amount once the quantity is rounded down to its tick.
        payAmount:
          mode === "buy" ? limitBaseAmount.mul(price).toFixed() : payAmount,
        receiveAmount,
        lifetimeDays: limitParams.max_lifetime_days,
        payCurrency: payCurrencyApi,
        receiveCurrency: receiveCurrencyApi,
        baseCurrency,
        quoteCurrency,
        baseAmount: baseAmtStr,
        limitPrice: parseAmountInput(limitPrice),
        payLogoUrl: mode === "buy" ? quoteCurrencyLogo : baseCurrencyLogo,
        receiveLogoUrl: mode === "buy" ? baseCurrencyLogo : quoteCurrencyLogo,
      });
      return;
    }

    onSubmit({
      mode,
      payAmount,
      receiveAmount,
      payCurrency: payCurrencyApi,
      receiveCurrency: receiveCurrencyApi,
      baseCurrency,
      quoteCurrency,
      createTradeBaseAmount: baseAmtStr,
      rate: price.toNumber(),
      baseAmountDecimals,
      quoteAmountDecimals,
    });
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex w-full items-center justify-between">
        <h1 className="text-lg font-bold tracking-tight text-foreground">
          <button
            type="button"
            className="flex items-center gap-2"
            aria-haspopup="dialog"
            onClick={() => setTypeSheetOpen(true)}
            data-attr="trade-order-type-menu-btn-open"
            id="trade-order-type-menu-btn-open"
          >
            {ORDER_TYPE_LABEL[orderType]}
            <ChevronDown className="size-4 text-muted-foreground" />
          </button>
        </h1>
        <TradeTypeModalDrawer
          open={typeSheetOpen}
          onOpenChange={setTypeSheetOpen}
          currentType={orderType}
          onSelect={selectOrderType}
        />
        <Link
          href={historyHref("trade")}
          className="relative rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground"
          aria-label="تاریخچه"
          data-attr="trade-header-history-link-go-to-trade-history"
          id="trade-header-history-link-go-to-trade-history"
        >
          <History className="size-5" />
          {hasOpenOrders && (
            <span className="absolute top-1 right-1 size-2 rounded-full bg-orange-500" />
          )}
        </Link>
      </div>

      <Tabs
        value={mode}
        onValueChange={(v) => {
          setMode(v as TradeSide);
          setPayAmount("");
          setReceiveAmount("");
          setPercent(0);
        }}
        className="flex w-full flex-col gap-4"
        dir="rtl"
      >
        <TabsList className="h-10 w-full rounded-lg bg-secondary p-1">
          <TabsTrigger
            value="buy"
            className={cn(
              "h-full flex-1 rounded-md text-sm font-medium transition-all",
              "data-[state=active]:bg-green-500/20 data-[state=active]:text-green-500 data-[state=active]:shadow-sm",
              "data-[state=inactive]:text-muted-foreground"
            )}
            data-attr="trade-mode-tab-switch-to-buy"
            id="trade-mode-tab-switch-to-buy"
          >
            خرید
          </TabsTrigger>
          <TabsTrigger
            value="sell"
            className={cn(
              "h-full flex-1 rounded-md text-sm font-medium transition-all",
              "data-[state=active]:bg-destructive/20 data-[state=active]:text-destructive data-[state=active]:shadow-sm",
              "data-[state=inactive]:text-muted-foreground"
            )}
            data-attr="trade-mode-tab-switch-to-sell"
            id="trade-mode-tab-switch-to-sell"
          >
            فروش
          </TabsTrigger>
        </TabsList>

        {marketDisabled && (
          <Alert
            variant="destructive"
            dir="rtl"
            className="rounded-lg border-0 bg-destructive/16 text-red-300 backdrop-blur-md dark:border-0 [&>svg]:size-4 [&>svg]:text-red-300"
          >
            <CircleAlert />
            <AlertDescription className="leading-4">
              {limitOffForMarket
                ? "معامله با قیمت ثابت برای این بازار فعال نیست."
                : "بازار انتخاب شده غیرفعال است."}
            </AlertDescription>
          </Alert>
        )}

        <OtcCurrencyPickerModal
          open={picker === "base"}
          onOpenChange={(o) => {
            if (!o) setPicker(null);
          }}
          title={mode === "sell" ? "ارز پرداختی" : "ارز دریافتی"}
          mode="base"
          userUuid={userUuid}
          selectedCode={baseCurrency}
          onSelect={(code) => {
            setBaseCurrency(code);
            setPayAmount("");
            setReceiveAmount("");
            setPercent(0);
          }}
          onToggleFavorite={handleToggleFavorite}
          favoritePendingCode={favoritePendingCode}
        />
        <OtcCurrencyPickerModal
          open={picker === "quote"}
          onOpenChange={(o) => {
            if (!o) setPicker(null);
          }}
          title={mode === "buy" ? "ارز پرداختی" : "ارز دریافتی"}
          mode="quote"
          options={quotePickerOptions}
          selectedCode={quoteCurrency}
          onSelect={(code) => {
            setQuoteCurrency(code);
            setPayAmount("");
            setReceiveAmount("");
            setPercent(0);
          }}
        />

        <div className="flex flex-col gap-4 rounded-2xl bg-primary-foreground p-4 md:p-5 lg:p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-muted-foreground">
              پرداخت
            </span>
            <span className="flex items-center space-x-1 text-xs font-medium text-muted-foreground">
              <span>موجودی:</span>
              <span>{displayCurrencyCode(payCurrencyApi)}</span>
              <span>
                {isBalanceVisible
                  ? formatIrt(
                      displayPayBal.toDP(payBalanceDecimals).toFixed(),
                      {
                        maximumFractionDigits: payBalanceDecimals,
                      }
                    )
                  : "*****"}
              </span>
              {isLimit && (
                <Link
                  href="/deposit"
                  aria-label="واریز"
                  className="transition-colors hover:text-foreground"
                  data-attr="trade-pay-balance-link-go-to-deposit"
                  id="trade-pay-balance-link-go-to-deposit"
                >
                  <CirclePlus className="size-4" />
                </Link>
              )}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {side === TradeSideType.BUY ? (
              <button
                type="button"
                onClick={() => setPicker("quote")}
                dir="rtl"
                disabled={!quoteOptions.length}
                className="flex h-9 w-full max-w-fit min-w-min items-center justify-between gap-1 rounded-full bg-muted px-2.5 text-xs font-medium text-foreground transition-colors enabled:hover:bg-white/5 disabled:opacity-50"
                data-attr="trade-pay-currency-btn-open-quote-picker"
                id="trade-pay-currency-btn-open-quote-picker"
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <RemoteLogoImage
                    src={quoteCurrencyLogo}
                    alt={displayCurrencyCode(quoteCurrency)}
                    fallbackText={displayCurrencyCode(quoteCurrency)}
                    size={20}
                    className="size-5"
                    pending={quotesLoading}
                  />
                  <span className="truncate">
                    {quoteCurrency
                      ? displayCurrencyCode(quoteCurrency)
                      : "انتخاب"}
                  </span>
                </span>
                <ChevronDown className="size-3 shrink-0 text-muted-foreground" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setPicker("base")}
                dir="rtl"
                disabled={!hasBaseMarkets}
                className="flex h-9 w-full max-w-fit min-w-min items-center justify-between gap-1 rounded-full bg-muted px-2.5 text-xs font-medium text-foreground transition-colors enabled:hover:bg-white/5 disabled:opacity-50"
                data-attr="trade-pay-currency-btn-open-base-picker"
                id="trade-pay-currency-btn-open-base-picker"
              >
                <RemoteLogoImage
                  src={baseCurrencyLogo}
                  alt={displayCurrencyCode(baseCurrency)}
                  fallbackText={displayCurrencyCode(baseCurrency)}
                  size={20}
                  className="size-5"
                  pending={basesLoading}
                />
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="truncate">
                    {baseCurrency
                      ? displayCurrencyCode(baseCurrency)
                      : "انتخاب"}
                  </span>
                </span>
                <ChevronDown className="size-3 shrink-0 text-muted-foreground" />
              </button>
            )}
            <Input
              dir="ltr"
              className={cn(
                "h-10 flex-1 border-none bg-transparent pl-0 text-start text-sm font-medium text-foreground",
                validationError && "text-destructive"
              )}
              placeholder={
                isLimit
                  ? `مقدار ${mode === "buy" ? "خرید" : "فروش"} را وارد کنید`
                  : minmaxPlaceholderPay
              }
              value={payAmount}
              inputMode={payAmountDecimals > 0 ? "decimal" : "numeric"}
              onChange={handlePayAmountChange}
              aria-label="مبلغ پرداخت"
              id="trade-pay-amount-input-enter-pay-amount"
              data-attr="trade-pay-amount-input-enter-pay-amount"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Slider
              value={[percent]}
              onValueChange={handlePercentChange}
              max={100}
              step={1}
              dir="ltr"
              className="[&_.relative]:h-1"
              disabled={!displayPayBal.gt(0)}
              data-attr="trade-pay-amount-slider-set-amount-percentage"
              id="trade-pay-amount-slider-set-amount-percentage"
            />
            <div className="mt-1 flex justify-between text-[10px] text-[#525252]">
              {PERCENT_MARKS.map((p) => (
                <span key={p}>{p}٪</span>
              ))}
            </div>
          </div>
          {validationError && (
            <p className="text-xs text-destructive">{validationError}</p>
          )}
        </div>

        {isLimit && (
          <div className="flex flex-col gap-4 rounded-2xl bg-primary-foreground p-4 md:p-5 lg:p-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-muted-foreground">
                با قیمت
              </span>
              {/* Reads with the input below: the price of one base unit. */}
              <span
                dir="ltr"
                className="text-xs font-medium text-muted-foreground"
              >
                {`1 ${displayCurrencyCode(baseCurrency)} ≈`}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="shrink-0 p-2 text-sm font-medium text-foreground">
                {displayCurrencyCode(quoteCurrency)}
              </span>
              <Input
                dir="ltr"
                className="h-10 flex-1 border-none bg-transparent pl-0 text-start text-sm font-medium text-foreground"
                placeholder={`قیمت ${mode === "buy" ? "خرید" : "فروش"} را وارد کنید`}
                value={limitPrice}
                inputMode={limitPriceDecimals > 0 ? "decimal" : "numeric"}
                onChange={handleLimitPriceChange}
                aria-label="قیمت سفارش"
                id="trade-limit-price-input-enter-limit-price"
                data-attr="trade-limit-price-input-enter-limit-price"
              />
            </div>
            {limitPriceError && (
              <p className="text-xs text-destructive">{limitPriceError}</p>
            )}
          </div>
        )}

        <div className="flex flex-col gap-4 rounded-2xl bg-primary-foreground p-4 md:p-5 lg:p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-muted-foreground">
              دریافت
            </span>
            <span className="flex space-x-1 text-xs font-medium text-muted-foreground">
              <span>موجودی:</span>
              <span>{displayCurrencyCode(receiveCurrencyApi)}</span>
              <span>
                {isBalanceVisible
                  ? formatIrt(
                      displayRecvBal.toDP(receiveBalanceDecimals).toFixed(),
                      { maximumFractionDigits: receiveBalanceDecimals }
                    )
                  : "*****"}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            {side === TradeSideType.SELL ? (
              <button
                type="button"
                onClick={() => setPicker("quote")}
                dir="rtl"
                disabled={!quoteOptions.length}
                className="flex h-9 w-full max-w-fit min-w-min items-center justify-between gap-1 rounded-full bg-muted px-2.5 text-xs font-medium text-foreground transition-colors enabled:hover:bg-white/5 disabled:opacity-50"
                data-attr="trade-receive-currency-btn-open-quote-picker"
                id="trade-receive-currency-btn-open-quote-picker"
              >
                <RemoteLogoImage
                  src={quoteCurrencyLogo}
                  alt={displayCurrencyCode(quoteCurrency)}
                  fallbackText={displayCurrencyCode(quoteCurrency)}
                  size={20}
                  className="size-5"
                  pending={quotesLoading}
                />
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="truncate">
                    {quoteCurrency
                      ? displayCurrencyCode(quoteCurrency)
                      : "انتخاب"}
                  </span>
                </span>
                <ChevronDown className="size-3 shrink-0 text-muted-foreground" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setPicker("base")}
                dir="rtl"
                disabled={!hasBaseMarkets}
                className="flex h-9 w-full max-w-fit min-w-min items-center justify-between gap-1 rounded-full bg-muted px-2.5 text-xs font-medium text-foreground transition-colors enabled:hover:bg-white/5 disabled:opacity-50"
                data-attr="trade-receive-currency-btn-open-base-picker"
                id="trade-receive-currency-btn-open-base-picker"
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <RemoteLogoImage
                    src={baseCurrencyLogo}
                    alt={displayCurrencyCode(baseCurrency)}
                    fallbackText={displayCurrencyCode(baseCurrency)}
                    size={20}
                    className="size-5"
                    pending={basesLoading}
                  />
                  <span className="truncate">
                    {baseCurrency
                      ? displayCurrencyCode(baseCurrency)
                      : "انتخاب"}
                  </span>
                </span>
                <ChevronDown className="size-3 shrink-0 text-muted-foreground" />
              </button>
            )}
            <Input
              dir="ltr"
              className="h-10 flex-1 border-none bg-transparent pl-0 text-start text-sm font-medium text-foreground placeholder:text-muted-foreground/30"
              placeholder={isLimit ? "0.0" : minmaxPlaceholderReceive}
              value={receiveAmount}
              inputMode={receiveAmountDecimals > 0 ? "decimal" : "numeric"}
              onChange={handleReceiveAmountChange}
              aria-label="مبلغ دریافت"
              id="trade-receive-amount-input-enter-receive-amount"
              data-attr="trade-receive-amount-input-enter-receive-amount"
            />
          </div>
        </div>

        {!isLimit && (
          <QuoteRateRow
            isLoading={quoteQuery.isLoading}
            quoteUpdatedAt={quoteUpdatedAt}
            rateLabel={rateLabel}
          />
        )}

        <div className="flex flex-row gap-2">
          <Button
            className={cn(
              "h-10 w-full rounded-xl text-sm font-semibold lg:h-14",
              mode === "buy"
                ? "bg-[#22C55E] text-white hover:bg-[#16A34A]"
                : "bg-destructive text-white hover:bg-destructive/90"
            )}
            onClick={handleCTAClick}
            data-attr="trade-submit-btn-open-trade-confirm"
            id="trade-submit-btn-open-trade-confirm"
            disabled={
              !decimalize(parseAmountInput(payAmount)).gt(0) ||
              !decimalize(parseAmountInput(receiveAmount)).gt(0) ||
              !price ||
              // A limit order checks against its params, not the live quote.
              (isLimit ? !limitParams : !quote) ||
              !!validationError ||
              !!limitPriceError ||
              marketDisabled
            }
          >
            {mode === "buy"
              ? `خرید ${baseCurrencyDetail?.currency.persian_name ?? ""}`
              : `فروش ${baseCurrencyDetail?.currency.persian_name ?? ""}`}
          </Button>
          <Button
            size="icon"
            variant="secondary"
            className="size-10 shrink-0 rounded-lg bg-muted lg:hidden"
            onClick={() => setChartOpen(true)}
            disabled={!baseCurrency}
            aria-label="نمودار قیمت"
            data-attr="trade-chart-btn-open-price-chart"
            id="trade-chart-btn-open-price-chart"
          >
            <ChartLineIcon className="size-6" />
          </Button>
        </div>
      </Tabs>
      <PriceChartsModal
        open={chartOpen}
        onOpenChange={setChartOpen}
        currency={baseCurrency}
        quoteCurrency={quoteCurrency}
        livePrice={quote?.applied_price}
        isLivePriceLoading={quoteQuery.isLoading}
      />
    </div>
  );
}

export function TradeClient() {
  // Each order type is its own feature (TRADE_SIMPLE / TRADE_LIMIT); the
  // surrounding trade/layout.tsx guards the parent TRADE key.
  const searchParams = useSearchParams();
  const rawType = searchParams.get(TRADE_ORDER_TYPE_PARAM);
  const simple = useFeature(TRADE_TYPE_FEATURE.market);
  const limit = useFeature(TRADE_TYPE_FEATURE.limit);
  // A bare /trade opens the market form; when that one is off but limit is
  // on, open limit instead of a forbidden page. An explicit `?type=` is kept.
  const openLimitByDefault =
    rawType == null &&
    !simple.isLoading &&
    !limit.isLoading &&
    simple.state.displayType !== "VISIBLE" &&
    limit.state.displayType === "VISIBLE";

  useEffect(() => {
    if (!openLimitByDefault) return;
    replaceTradeSearchParams((params) =>
      params.set(TRADE_ORDER_TYPE_PARAM, "limit")
    );
  }, [openLimitByDefault]);

  if (openLimitByDefault) return <TradePageSkeleton />;

  return (
    <FeatureGuard
      feature={TRADE_TYPE_FEATURE[parseTradeOrderType(rawType)]}
      fallback={<TradePageSkeleton />}
    >
      <TradePageContent />
    </FeatureGuard>
  );
}

function TradePageContent() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const searchParams = useSearchParams();
  const userUuid = useAuthStore((s) => s.user?.id) ?? getStoredUserUuid() ?? "";

  const [pair, setPair] = useState<ChartPair>({
    base: "",
    quote: "",
    side: TradeSideType.BUY,
    noQuotes: false,
    quoteError: false,
  });
  // Until the card reports its pair, the URL pair is the best guess. The chart
  // column holds its place (as a skeleton) while the pair resolves, the same
  // as the page skeleton does. A base with no quotes keeps the box and shows
  // the chart's empty state instead of dropping the column.
  const chartBase = pair.base || (searchParams.get("base") ?? "");
  const chartQuote = pair.quote || (searchParams.get("quote") ?? "");

  useEffect(() => {
    router.prefetch(historyHref("trade"));
  }, [router]);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [tradeDetails, setTradeDetails] = useState<TradeDetails | null>(null);
  const [liveQuote, setLiveQuote] = useState<OTCQuoteOutputDTOV1 | null>(null);
  const [modalQuoteLoading, setModalQuoteLoading] = useState(false);
  // The catch in handleConfirm toasts the API's message itself.
  const createMut = useOtcCreateTrade(SUPPRESS_ERROR_TOAST);
  const [limitConfirmOpen, setLimitConfirmOpen] = useState(false);
  const [limitDetails, setLimitDetails] = useState<LimitOrderDetails | null>(
    null
  );
  // The catch below toasts the API's message itself.
  const createLimitMut = useOtcCreateLimitOrder(SUPPRESS_ERROR_TOAST);

  const [modalError, setModalError] = useState<string | null>(null);
  const showUsdtIrtHaltNotice = useUsdtIrtTradingHalted();

  const handleLiveQuote = useCallback((next: OTCQuoteOutputDTOV1 | null) => {
    setLiveQuote(next);
  }, []);

  // The card keeps its last quote across a pair or side change; only a quote
  // for the current selection is the chart header's live price.
  const isLiveQuoteCurrent =
    liveQuote != null &&
    Boolean(pair.base && pair.quote) &&
    liveQuote.side === pair.side &&
    sameTradeCurrencyCode(liveQuote.base_currency.code, pair.base) &&
    sameTradeCurrencyCode(liveQuote.quote_currency.code, pair.quote);

  // A submit that answers after the user left /trade must not pull them back
  // to its result page.
  const mountedRef = useRef(false);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // While an order is in flight its confirm sheet cannot be closed, so the
  // response always lands on the sheet that sent it.
  const isTradeSubmitting = createMut.isPending || modalQuoteLoading;
  const isLimitSubmitting = createLimitMut.isPending;

  // Same rule as the card: a fresh mount owns no leftover confirm-modal state.
  useEffect(() => {
    queueMicrotask(() => {
      setConfirmOpen(false);
      setTradeDetails(null);
      setModalQuoteLoading(false);
      setModalError(null);
      createMut.reset();
      setLimitConfirmOpen(false);
      setLimitDetails(null);
      createLimitMut.reset();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset leftover confirm-modal state on mount only
  }, []);

  const handleTradeSubmit = (details: TradeDetails) => {
    setTradeDetails(details);
    setModalError(null);
    setConfirmOpen(true);
  };

  const handleLimitSubmit = (details: LimitOrderDetails) => {
    setLimitDetails(details);
    setLimitConfirmOpen(true);
  };

  const sideFor = (m: "buy" | "sell") =>
    m === "buy" ? TradeSideType.BUY : TradeSideType.SELL;

  // Amounts follow the card's live quote so a refetch updates the open sheet
  // without a second request.
  const derivedAmounts = useMemo(
    () =>
      tradeDetails && liveQuote
        ? deriveAmountsFromQuote(tradeDetails, liveQuote)
        : null,
    [tradeDetails, liveQuote]
  );

  const handleConfirm = async () => {
    if (!userUuid || !tradeDetails) return;
    setModalError(null);
    setModalQuoteLoading(true);
    const base = toCurrencyType(tradeDetails.baseCurrency);
    const qv = toCurrencyType(tradeDetails.quoteCurrency);
    try {
      const fresh = await otcGetQuote(userUuid, base, qv, {
        side: sideFor(tradeDetails.mode),
      });
      if (fresh.status !== 200) {
        toast.error("تایید قیمت ممکن نشد.");
        return;
      }
      const executionQuote = normalizeOtcQuote(fresh.data);
      setLiveQuote(executionQuote);
      // The payload rides on this quote's token, so the amount has to be the
      // one derived from THIS quote's price — not the one the card computed
      // before the sheet opened.
      const amt =
        deriveAmountsFromQuote(tradeDetails, executionQuote)
          ?.createTradeBaseAmount ?? tradeDetails.createTradeBaseAmount;
      const res = await createMut.mutateAsync({
        userUuid,
        data: { quote_token: fresh.data.quote_token, amount: amt },
      });
      if (res.status === 201) {
        // Both legs moved, so every wallet read (balances, accounts list,
        // portfolio stats, allocation), every OTC market quote and the trade
        // list are stale. Not awaited — the result page does not render a
        // balance, and awaiting here just delays the navigation behind refetches
        // whose results this screen throws away. The result page invalidates
        // again once the trade settles — see `invalidateAfterTrade`.
        invalidateAfterTrade(queryClient, userUuid);
        const tradeUuid = res.data.otc_trade_uuid;
        setConfirmOpen(false);
        toast.success("معامله با موفقیت ثبت شد.");
        if (mountedRef.current) router.push(`/trade/${tradeUuid}`);
      }
    } catch (e) {
      toast.error(otcErrorMessage(e, "ثبت معامله انجام نشد."));
    } finally {
      setModalQuoteLoading(false);
    }
  };

  const handleLimitConfirm = async () => {
    if (!userUuid || !limitDetails) return;
    try {
      const res = await createLimitMut.mutateAsync({
        userUuid,
        data: {
          base_currency_type: toCurrencyType(limitDetails.baseCurrency),
          quote_currency_type: toCurrencyType(limitDetails.quoteCurrency),
          side: sideFor(limitDetails.mode),
          amount: limitDetails.baseAmount,
          limit_price: toOtcLimitPriceRequest(
            limitDetails.limitPrice,
            toCurrencyType(limitDetails.quoteCurrency)
          ),
        },
      });
      if (res.status === 201) {
        // The pay leg is blocked now, so balances moved even though nothing
        // has traded yet.
        invalidateAfterTrade(queryClient, userUuid);
        setLimitConfirmOpen(false);
        toast.success("سفارش با موفقیت ثبت شد.");
        if (mountedRef.current) {
          router.push(`/trade/${res.data.otc_trade_uuid}`);
        }
      }
    } catch (e) {
      toast.error(otcErrorMessage(e, "ثبت سفارش انجام نشد."));
    }
  };

  // URL pair until the card reports its own, same as the skeleton, so the
  // notice does not drop out and come back while the card mounts.
  const isUsdtTmnMarket = isUsdtIrtPair(chartBase, chartQuote);

  return (
    <>
      <TradePageShell
        showNotice={
          shouldShowUsdtIrtHaltNotice(showUsdtIrtHaltNotice) && isUsdtTmnMarket
        }
        feeNote={
          parseTradeOrderType(searchParams.get(TRADE_ORDER_TYPE_PARAM)) ===
          "limit"
            ? "کارمزد معامله قیمت ثابت در ناربیت همیشه صفر است."
            : undefined
        }
        card={
          // No pair key here: the card writes the resolved pair into the URL
          // itself, so keying on it remounted the card on a bare /trade and
          // aborted the quote/balance requests it had just started.
          <SimpleTradeCard
            onSubmit={handleTradeSubmit}
            onSubmitLimit={handleLimitSubmit}
            onLiveQuote={handleLiveQuote}
            onPairChange={setPair}
            userUuid={userUuid}
          />
        }
        chart={
          pair.base && (pair.quote || pair.noQuotes) ? (
            <PriceSection
              currency={pair.base}
              quoteCurrency={pair.quote}
              livePrice={
                isLiveQuoteCurrent ? liveQuote.applied_price : undefined
              }
              isLivePriceLoading={
                !isLiveQuoteCurrent && !pair.quoteError && !pair.noQuotes
              }
            />
          ) : (
            <PriceSectionSkeleton
              showSecondaryPrice={showsSecondaryUsdtPrice(
                chartBase,
                chartQuote
              )}
            />
          )
        }
      />
      <DrawerOrModal
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        dismissible={!isTradeSubmitting}
        title="تایید معامله"
        dialogContentClassName="max-w-[372px]"
      >
        <div dir="rtl">
          {modalError && (
            <p
              className="mt-1 mb-2 px-4 text-center text-xs text-red-500"
              dir="rtl"
            >
              {modalError}
            </p>
          )}
          {tradeDetails && (
            <div className="overflow-y-auto">
              <TradeConfirmModalContent
                details={tradeDetails}
                derived={derivedAmounts}
                onConfirm={handleConfirm}
                isSubmitting={createMut.isPending}
                quote={liveQuote}
                isQuoteLoading={modalQuoteLoading || !liveQuote}
              />
            </div>
          )}
        </div>
      </DrawerOrModal>
      <DrawerOrModal
        open={limitConfirmOpen}
        onOpenChange={setLimitConfirmOpen}
        dismissible={!isLimitSubmitting}
        title="تایید معامله"
        dialogContentClassName="max-w-[372px]"
      >
        {limitDetails && (
          <div className="overflow-y-auto" dir="rtl">
            <LimitConfirmModalContent
              details={limitDetails}
              onConfirm={handleLimitConfirm}
              isSubmitting={isLimitSubmitting}
            />
          </div>
        )}
      </DrawerOrModal>
    </>
  );
}
