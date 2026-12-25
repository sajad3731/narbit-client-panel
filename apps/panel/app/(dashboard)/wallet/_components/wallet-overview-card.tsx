"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button, Card, CardContent, cn } from "@narbit/uikit";
import {
  Eye,
  EyeOff,
  ChevronDown,
  TrendingUp,
  TrendingDown,
  ArrowDownLeft,
  ArrowUpLeft,
  History,
  Lock,
} from "lucide-react";
import type {
  GetAllocationNormalized,
  PortfolioStatsNormalized,
} from "@narbit/data/hooks";
import { decimalize, formatIrt } from "@narbit/utils";
import {
  formatUsdt,
  formatSignedPercent,
  maskBalance,
  maskPercent,
} from "./formatters";
import { WalletAllocationChart } from "./wallet-allocation-chart";
import { FeatureButton } from "@/components/features";
import { useFeatureDisabled } from "@/lib/features";
import { historyHref } from "@/app/(dashboard)/history/_lib/search-params";
import { ALERT_ANCHOR } from "@/lib/announcements/anchor-keys";

interface WalletOverviewCardProps {
  stats: PortfolioStatsNormalized | undefined;
  /**
   * Locked value in the selected currency (toman / USDT), already part of the
   * total above; undefined while accounts load.
   */
  totalBlockedValue?: string | undefined;
  isLoading: boolean;
  isError: boolean;
  selectedCurrency: "TMN" | "USDT";
  isBalanceVisible: boolean;
  onToggleVisibility: () => void;
  onOpenCurrencyModal: () => void;
  onDepositClick: () => void;
  onWithdrawClick: () => void;
  /** Allocation data for the embedded donut (shown on >= sm screens). */
  allocationData?: GetAllocationNormalized | undefined;
  isAllocationLoading?: boolean;
  isAllocationError?: boolean;
  onAllocationRetry?: () => void;
  /** Show the embedded donut + legend on the left half. Defaults to true. */
  showAllocation?: boolean;
}

export function WalletOverviewCard({
  stats,
  totalBlockedValue,
  isLoading,
  isError,
  selectedCurrency,
  isBalanceVisible,
  onToggleVisibility,
  onOpenCurrencyModal,
  onDepositClick,
  onWithdrawClick,
  allocationData,
  isAllocationLoading = false,
  isAllocationError = false,
  onAllocationRetry,
  showAllocation = true,
}: WalletOverviewCardProps) {
  const router = useRouter();

  // WALLET_PNL gates the 24h change row (amount %, trend icon) and the
  // allocation donut (empty when disabled).
  const { isGated: pnlGated } = useFeatureDisabled("WALLET_PNL");

  const currencyLabel = selectedCurrency === "TMN" ? "تومان" : "تتر";

  const rawBalance =
    selectedCurrency === "TMN"
      ? formatIrt(stats?.total_value_irt)
      : formatUsdt(stats?.total_value_usdt);

  const displayBalance = isBalanceVisible
    ? rawBalance
    : maskBalance(rawBalance);

  const isUsdt = selectedCurrency === "USDT";
  const changePercentRaw = isUsdt
    ? stats?.change_24h_percent_usdt
    : stats?.change_24h_percent;
  const changeAmountRaw = isUsdt
    ? stats?.change_24h_amount_usdt
    : stats?.change_24h_amount_irt;
  const changeAmountLabel = isUsdt ? "تتر" : "تومان";

  const changePercent = formatSignedPercent(
    decimalize(changePercentRaw).toDP(2).toFixed()
  );
  const changeAmount = isUsdt
    ? formatUsdt(changeAmountRaw)
    : formatIrt(changeAmountRaw);
  const isPositiveChange = decimalize(changePercentRaw).gte(0);

  // Cut down to the digits the banner shows, so a total below one display
  // unit (under 1 toman / 0.01 USDT) hides the banner instead of reading "+0".
  const blockedDisplayValue =
    totalBlockedValue === undefined
      ? undefined
      : decimalize(totalBlockedValue)
          .toDP(isUsdt ? 2 : 0)
          .toFixed();

  /**
   * Right-half overview content. Each row is right-aligned so labels sit at the
   * RTL reading start (visual right) and trailing icons fall on the visual left.
   */
  const overviewSection = (
    <div className="my-auto flex flex-1 flex-col gap-3 text-right">
      {/* Top: label + eye icon (eye visually to the LEFT of the text) */}
      <div className="flex items-center justify-center gap-1.5 md:justify-start">
        <span className="text-sm text-muted-foreground">ارزش دارایی‌ها</span>
        <button
          type="button"
          onClick={onToggleVisibility}
          aria-label={isBalanceVisible ? "مخفی کردن موجودی" : "نمایش موجودی"}
          className="text-muted-foreground transition-colors hover:text-foreground"
          data-attr="wallet-overview-balance-visibility-btn-toggle-balance"
          id="wallet-overview-balance-visibility-btn-toggle-balance"
        >
          {isBalanceVisible ? (
            <Eye className="size-5" />
          ) : (
            <EyeOff className="size-5" />
          )}
        </button>
      </div>

      {/* Big balance + currency unit (number visually right, label visually left) */}
      {isLoading ? (
        <div className="h-10 w-48 animate-pulse self-start rounded-lg bg-muted" />
      ) : isError ? (
        <span className="self-start text-sm text-destructive">
          خطا در دریافت اطلاعات
        </span>
      ) : (
        <div className="flex items-center justify-center gap-1 md:justify-start">
          <span className="text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
            {displayBalance}
          </span>
          {/* Currency selector – chevron visually LEFT of the label */}
          <button
            type="button"
            onClick={onOpenCurrencyModal}
            className="flex w-fit items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
            data-attr="wallet-overview-currency-btn-open-currency-picker"
            id="wallet-overview-currency-btn-open-currency-picker"
          >
            <span>{currencyLabel}</span>
            <ChevronDown className="size-4" />
          </button>
        </div>
      )}

      {/* 24h change row – icon visually leftmost; label "تغییرات امروز" rightmost */}
      {!isLoading && !isError && (
        <div className="flex flex-col-reverse flex-wrap items-center justify-start gap-x-2 gap-y-1 text-sm lg:items-start">
          <span className="text-muted-foreground">تغییرات امروز</span>
          {pnlGated ? (
            <span className="text-muted-foreground">-</span>
          ) : (
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  !isBalanceVisible
                    ? "text-muted-foreground"
                    : isPositiveChange
                      ? "text-emerald-500"
                      : "text-destructive"
                )}
              >
                {isBalanceVisible
                  ? `${changeAmount} ${changeAmountLabel}`
                  : "***"}
              </span>
              {isBalanceVisible &&
                (isPositiveChange ? (
                  <TrendingUp className="size-4 shrink-0 text-emerald-500" />
                ) : (
                  <TrendingDown className="size-4 shrink-0 text-destructive" />
                ))}
              <span
                className={cn(
                  "font-normal",
                  !isBalanceVisible
                    ? "text-muted-foreground"
                    : isPositiveChange
                      ? "text-emerald-500"
                      : "text-destructive"
                )}
                style={{ direction: "ltr" }}
              >
                {isBalanceVisible ? changePercent : maskPercent()}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Locked balance banner – lock + label at the RTL start, amount at the end */}
      {!isLoading &&
        !isError &&
        blockedDisplayValue !== undefined &&
        decimalize(blockedDisplayValue).gt(0) && (
          <div
            className="flex items-center justify-between gap-2 rounded-lg bg-muted/40 px-4 py-3"
            data-attr="wallet-overview-locked-balance-banner"
            id="wallet-overview-locked-balance-banner"
          >
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Lock className="size-4 shrink-0" />
              <span className="text-xs font-medium">موجودی قفل شده</span>
            </div>
            <div className="flex items-center gap-1">
              <span
                className="text-sm font-medium text-foreground"
                style={{ direction: "ltr" }}
              >
                {isBalanceVisible
                  ? isUsdt
                    ? formatUsdt(blockedDisplayValue)
                    : formatIrt(blockedDisplayValue)
                  : maskBalance("")}
              </span>
              <span className="text-xs text-muted-foreground">
                {currencyLabel}
              </span>
            </div>
          </div>
        )}

      {/* Action buttons row – واریز primary, equal-width with outline buttons */}
      <div className="mt-auto hidden gap-2 pt-2 md:flex">
        <FeatureButton
          feature="DEPOSIT"
          variant="default"
          size="sm"
          className="max-w-max gap-1.5"
          onClick={onDepositClick}
          data-attr="wallet-overview-deposit-btn-open-deposit-methods"
          id="wallet-overview-deposit-btn-open-deposit-methods"
        >
          <ArrowDownLeft className="size-4" />
          واریز
        </FeatureButton>
        <FeatureButton
          feature="WITHDRAWAL"
          variant="outline"
          size="sm"
          className="max-w-max gap-1.5"
          onClick={onWithdrawClick}
          data-attr="wallet-overview-withdraw-btn-open-withdraw-methods"
          id="wallet-overview-withdraw-btn-open-withdraw-methods"
        >
          <ArrowUpLeft className="size-4" />
          برداشت
        </FeatureButton>
        <Button
          variant="ghost"
          size="sm"
          className="max-w-max gap-1.5"
          onClick={() => router.push(historyHref("deposit", "fiat"))}
          data-attr="wallet-overview-history-btn-go-to-history"
          id="wallet-overview-history-btn-go-to-history"
        >
          <History className="size-4" />
          تاریخچه
        </Button>
      </div>
    </div>
  );

  return (
    <Card
      data-alert-anchor={ALERT_ANCHOR.WALLET_BALANCE_CARD}
      className="col-span-3 flex rounded-2xl border-0 bg-background shadow-none"
    >
      <CardContent className="my-auto w-full p-4 sm:p-6">
        {showAllocation ? (
          <div className="flex flex-col gap-5 sm:flex-row sm:items-stretch sm:gap-6">
            {/* Overview half is rendered first so it sits at the RTL reading start (visual RIGHT). */}
            {overviewSection}

            {/* Donut + legend (visual LEFT half on >= sm; hidden on mobile per Figma). */}
            <div className="hidden shrink-0 items-center justify-center sm:flex sm:w-[180px]">
              {pnlGated ? (
                <div className="flex h-[140px] w-[140px] items-center justify-center rounded-full border border-dashed border-border text-sm text-muted-foreground">
                  -
                </div>
              ) : (
                <WalletAllocationChart
                  allocationData={allocationData}
                  isAllocationLoading={isAllocationLoading}
                  isAllocationError={isAllocationError}
                  onAllocationRetry={onAllocationRetry ?? (() => {})}
                  isBalanceVisible={isBalanceVisible}
                  size={140}
                  legendVariant="rows"
                />
              )}
            </div>
          </div>
        ) : (
          overviewSection
        )}
      </CardContent>
    </Card>
  );
}
