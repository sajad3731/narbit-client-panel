"use client";

import Link from "next/link";
import { Button, cn } from "@narbit/uikit";
import {
  ArrowLeft,
  BadgeAlert,
  BadgeCheck,
  ChevronRight,
  History,
  Orbit,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { OtcTradeNormalized } from "@narbit/data/hooks";
import {
  OTCOrderType,
  OTCTradeStatusType,
  type CurrencyMeta,
} from "@narbit/data/model";
import { formatIrt, getTickSizeDecimals } from "@narbit/utils";
import { RemoteLogoImage } from "@/components/remote-logo-image";
import { historyHref } from "@/app/(dashboard)/history/_lib/search-params";
import {
  displayCurrencyCode,
  isOpenLimitOrder,
  limitOrderCancelReason,
  limitOrderHeading,
  otcReceivedAmount,
  showsLimitOrderExpiry,
  type LimitOrderHeroState,
} from "../otc-helpers";
import { resolveOtcTradeLegCurrencies } from "../otc-trade-legs";
import { CancelLimitOrderButton } from "./cancel-limit-order-button";

/**
 * Formats an amount already denominated in its display currency.
 * Toman (TMN) is whole-number; every other currency uses the decimal count
 * derived from its `precision` tick size (same approach as SimpleTrade /
 * trade history).
 */
function formatByCurrency(
  amount: string | null | undefined,
  currency: CurrencyMeta
): string {
  if (amount == null || amount === "") return "—";
  const maximumFractionDigits =
    currency.code === "TMN" ? 0 : getTickSizeDecimals(currency.precision);
  return formatIrt(amount, { maximumFractionDigits });
}

function mapTradeForView(trade: OtcTradeNormalized) {
  const legs = resolveOtcTradeLegCurrencies({
    side: trade.side,
    baseCurrency: trade.base_currency,
    quoteCurrency: trade.quote_currency,
  });
  // Rial → Toman conversion + currency remapping happen in the normalizer;
  // here we only pick the output amount and format via currency precision.
  return {
    isBuy: legs.isBuy,
    payCurrency: legs.payCurrency,
    receiveCurrency: legs.receiveCurrency,
    payAmount: trade.input_amount,
    receiveAmount: otcReceivedAmount(trade),
  };
}

function statusTitle(isBuy: boolean) {
  return isBuy ? "خرید موفق" : "فروش موفق";
}

interface HeroStyle {
  Icon: LucideIcon;
  icon: string;
  glow: string;
}

const SUCCESS_HERO: HeroStyle = {
  Icon: BadgeCheck,
  icon: "text-[#22C55E]",
  glow: "bg-green-600",
};

const FAILED_HERO: HeroStyle = {
  Icon: BadgeCheck,
  icon: "text-[#EF4444]",
  glow: "bg-red-600",
};

const LIMIT_HERO: Record<LimitOrderHeroState, HeroStyle> = {
  placed: SUCCESS_HERO,
  "in-progress": {
    Icon: Orbit,
    icon: "text-muted-foreground",
    glow: "bg-muted-foreground",
  },
  expired: {
    Icon: BadgeAlert,
    icon: "text-muted-foreground",
    glow: "bg-muted-foreground",
  },
  canceled: {
    Icon: BadgeAlert,
    icon: "text-muted-foreground",
    glow: "bg-muted-foreground",
  },
};

function marketHero(statusType: string): HeroStyle {
  const status = statusType.toUpperCase();
  if (
    status.includes("FAIL") ||
    status.includes("CANCEL") ||
    status.includes("REJECT") ||
    status.includes("ERROR") ||
    status.includes("EXPIRE")
  ) {
    return FAILED_HERO;
  }
  return SUCCESS_HERO;
}

function formatTradeDate(iso: string) {
  const date = new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
  const time = new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
  return `${date} | ${time}`;
}

function DetailRow({
  label,
  value,
  isLast,
}: {
  label: string;
  value: string;
  isLast?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between py-2",
        !isLast && "border-b border-muted"
      )}
    >
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <span dir="ltr" className="text-xs font-medium text-muted-foreground">
        {value}
      </span>
    </div>
  );
}

function TradeLeg({
  currency,
  amount,
  label,
}: {
  currency: CurrencyMeta;
  amount: string | null | undefined;
  label: string;
}) {
  return (
    <div className="flex flex-1 flex-col items-center gap-2 rounded-2xl bg-primary-foreground p-4">
      <RemoteLogoImage
        src={currency.logo_url}
        alt={currency.code}
        fallbackText={currency.code}
        size={32}
        className="size-8"
      />
      <div className="flex flex-col items-center gap-1">
        <span dir="ltr" className="text-sm font-medium text-foreground">
          {formatByCurrency(amount, currency)}{" "}
          {displayCurrencyCode(currency.code)}
        </span>
        <span className="text-xs font-semibold text-muted-foreground">
          {label}
        </span>
      </div>
    </div>
  );
}

function HistoryButton() {
  return (
    <Button className="gap-2 dark:border-[#333]" asChild>
      <Link
        href={historyHref("trade")}
        data-attr="trade-detail-history-link-go-to-trade-history"
        id="trade-detail-history-link-go-to-trade-history"
      >
        <History className="size-4" />
        تاریخچه معاملات
      </Link>
    </Button>
  );
}

/**
 * The OTC trade detail shared by the post-trade result page and the history
 * detail page. `justPlaced` is true only where the order form lands, so an
 * open limit order reads «ثبت موفق» there and «در حال انجام معامله...» when
 * it is opened again later.
 */
export function OtcTradeDetailView({
  trade,
  userUuid,
  tradeUuid,
  justPlaced,
  onBack,
}: {
  trade: OtcTradeNormalized;
  userUuid: string;
  tradeUuid: string;
  justPlaced: boolean;
  onBack: () => void;
}) {
  const mapped = mapTradeForView(trade);
  const isLimit = trade.order_type === OTCOrderType.LIMIT;
  const limitHeading = limitOrderHeading(trade, { justPlaced });
  const hero = limitHeading
    ? LIMIT_HERO[limitHeading.state]
    : marketHero(trade.status_type);
  const isOpen = isOpenLimitOrder(trade);
  // A limit order that left the book unfilled has nothing new in the wallet.
  const showsHistoryOnly =
    limitHeading?.state === "expired" || limitHeading?.state === "canceled";
  // Until it fires, a limit order's price is the one the user fixed. It sits
  // on the price tick, which can be finer than the currency precision, so it
  // is shown in full, as an approximate (≈) rate; a filled price is exact.
  const limitPrice =
    isLimit && trade.status_type !== OTCTradeStatusType.COMPLETED
      ? trade.limit_price
      : null;
  const showsLimitPrice = limitPrice != null;
  const unitPrice =
    limitPrice != null
      ? formatIrt(limitPrice, { maximumFractionDigits: 18 })
      : formatByCurrency(trade.applied_price, trade.quote_currency);
  const cancelReason = limitOrderCancelReason(trade);

  return (
    <div className="bg-background md:bg-primary-foreground md:px-4 md:pt-10 md:pb-8">
      <div className="mx-auto w-full md:max-w-[419px]">
        <Button
          variant="ghost"
          size="sm"
          className="mb-2 hidden gap-1 md:flex"
          onClick={onBack}
          data-attr="trade-detail-back-btn-go-back"
          id="trade-detail-back-btn-go-back"
        >
          <ChevronRight className="h-4 w-4 stroke-1" />
          بازگشت
        </Button>
        <div className="box-border flex min-h-[calc(100dvh-64px)] flex-col overflow-hidden md:min-h-auto md:rounded-3xl md:bg-background md:shadow-card-md">
          <div className="relative flex flex-1 flex-col items-center justify-center gap-4 p-4 pt-10">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[180px]">
              <div
                className={cn(
                  "absolute top-0 left-[50%] h-[200px] w-[200px] -translate-x-1/2 -translate-y-3/5 rounded-full blur-[80px]",
                  hero.glow
                )}
              />
            </div>
            <hero.Icon
              className={cn("relative z-10 size-16 stroke-[0.75]", hero.icon)}
            />
            <h2 className="relative z-10 text-xl font-bold tracking-[-0.6px] text-foreground">
              {limitHeading?.title ?? statusTitle(mapped.isBuy)}
            </h2>
            {limitHeading?.description && (
              <p className="relative z-10 max-w-[232px] text-center text-xs font-medium text-muted-foreground">
                {limitHeading.description}
              </p>
            )}
            <div className="relative z-10 flex w-full items-center gap-2">
              <TradeLeg
                currency={mapped.payCurrency}
                amount={mapped.payAmount}
                label="پرداختی"
              />
              <div className="absolute top-1/2 left-1/2 flex size-8 shrink-0 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-muted">
                <ArrowLeft className="size-4 text-muted-foreground" />
              </div>
              <TradeLeg
                currency={mapped.receiveCurrency}
                amount={mapped.receiveAmount}
                label="دریافتی"
              />
            </div>

            <div className="flex w-full flex-col px-4">
              <DetailRow
                label="ارز پرداختی"
                value={
                  displayCurrencyCode(mapped.payCurrency.code) +
                  " " +
                  mapped.payCurrency.persian_name
                }
              />
              <DetailRow
                label="ارز دریافتی"
                value={
                  displayCurrencyCode(mapped.receiveCurrency.code) +
                  " " +
                  mapped.receiveCurrency.persian_name
                }
              />
              <DetailRow
                label="قیمت واحد"
                value={`1 ${displayCurrencyCode(trade.base_currency.code)} ${showsLimitPrice ? "≈" : "="} ${unitPrice} ${displayCurrencyCode(trade.quote_currency.code)}`}
              />
              <DetailRow
                label={isLimit ? "تاریخ ثبت" : "تاریخ"}
                value={formatTradeDate(trade.created_at)}
              />
              {showsLimitOrderExpiry(trade) && trade.expires_at && (
                <DetailRow
                  label="تاریخ انقضا"
                  value={formatTradeDate(trade.expires_at)}
                />
              )}
              {cancelReason && (
                <DetailRow label="علت لغو" value={cancelReason} />
              )}
              <DetailRow label="کارمزد" value="0" isLast />
            </div>
          </div>

          <div className="flex flex-col gap-2.5 p-4">
            {isOpen && (
              <CancelLimitOrderButton
                userUuid={userUuid}
                tradeUuid={tradeUuid}
              />
            )}
            {isOpen || showsHistoryOnly ? (
              <HistoryButton />
            ) : (
              <Button className="gap-2 dark:border-[#333]" asChild>
                <Link
                  href="/wallet"
                  data-attr="trade-detail-wallet-link-go-to-wallet"
                  id="trade-detail-wallet-link-go-to-wallet"
                >
                  <Wallet className="size-4" />
                  کیف پول
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
