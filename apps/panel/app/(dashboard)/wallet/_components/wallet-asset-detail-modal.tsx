"use client";

import React from "react";
import {
  ArrowDownLeft,
  ArrowUpLeft,
  Lock,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Separator, Skeleton, TradeIcon, cn } from "@narbit/uikit";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { FeatureGate } from "@/components/features";
import { useFeatureDisabled } from "@/lib/features";
import { RemoteLogoImage } from "@/components/remote-logo-image";
import type { CurrencyMetaDTO, CurrencyType } from "@narbit/data/model";
import {
  type AccountAllocationItemNormalized,
  type AccountWithValuationNormalized,
  usePricesGetBulkCurrencyPricesNormalized,
} from "@narbit/data/hooks";
import { decimalize, formatIrt, type Irt } from "@narbit/utils";
import {
  formatUsdt,
  formatBalanceWithCode,
  formatSignedPercentString,
  maskBalance,
} from "./formatters";
import { useFiatDepositMethodModal } from "@/components/fiat-deposit-method";
import { buildTradeHrefFromAsset } from "@/lib/trade-href";
import { useIsMobile } from "@narbit/uikit/hooks/use-mobile";
import { useBalanceVisibility } from "@/lib/balance-visibility";
import { BlockedBalanceHint, hasBlockedBalance } from "./blocked-balance-info";

interface WalletAssetDetailModalProps {
  /** Preferred source: matched item from `useLedgerGetAllocationNormalized`. */
  allocationItem: AccountAllocationItemNormalized | null;
  /** Fallback used when allocation data is missing (e.g. brand new account). */
  fallbackAccount: AccountWithValuationNormalized | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  selectedCurrency: "TMN" | "USDT";
  /** True while allocation is still being fetched. */
  isLoading: boolean;
}

function AssetActionButton({
  label,
  icon,
  disabled,
  onClick,
  analyticsId,
  assetCode,
}: {
  label: string;
  icon: React.ReactNode;
  disabled: boolean;
  onClick: () => void;
  /** PostHog analytics id — see docs/ANALYTICS_IDS.md. */
  analyticsId: string;
  /** Asset the modal is showing, captured as an event property. */
  assetCode: string;
}) {
  return (
    <button
      type="button"
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      aria-disabled={disabled || undefined}
      data-attr={analyticsId}
      id={`${analyticsId}-${assetCode.toLowerCase()}`}
      data-ph-capture-attribute-asset={assetCode}
      className={cn(
        "flex flex-col items-center gap-2 rounded-xl border-border bg-primary-foreground p-5 transition-colors",
        disabled
          ? "cursor-not-allowed opacity-50"
          : "hover:border-orange-500 hover:bg-orange-500/10"
      )}
    >
      {icon}
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
    </button>
  );
}

function CoinLogo({
  logoPath,
  code,
}: {
  logoPath: string | null | undefined;
  code: string;
}) {
  return (
    <RemoteLogoImage
      src={logoPath}
      alt={code}
      size={40}
      fallbackText={code}
      className="mx-auto"
    />
  );
}

interface DisplayItem {
  currency: CurrencyMetaDTO;
  available: string;
  blocked: string;
  value_in_irt: Irt;
  value_in_usdt: string;
  /** Only present on the fallback account shape. */
  change_24h_percent?: string | null;
}

function pickDisplayItem(
  allocationItem: AccountAllocationItemNormalized | null,
  fallbackAccount: AccountWithValuationNormalized | null
): DisplayItem | null {
  if (allocationItem) {
    return {
      currency: allocationItem.currency,
      available: allocationItem.available,
      blocked: allocationItem.blocked,
      value_in_irt: allocationItem.value_in_irt,
      value_in_usdt: allocationItem.value_in_usdt,
      change_24h_percent: fallbackAccount?.change_24h_percent ?? null,
    };
  }
  if (fallbackAccount) {
    return {
      currency: fallbackAccount.currency,
      available: fallbackAccount.available,
      blocked: fallbackAccount.blocked,
      value_in_irt: fallbackAccount.value_in_irt,
      value_in_usdt: fallbackAccount.value_in_usdt,
      change_24h_percent: fallbackAccount.change_24h_percent ?? null,
    };
  }
  return null;
}

export function WalletAssetDetailModal({
  allocationItem,
  fallbackAccount,
  isOpen,
  onOpenChange,
  selectedCurrency,
  isLoading,
}: WalletAssetDetailModalProps) {
  const router = useRouter();
  const displayItem = pickDisplayItem(allocationItem, fallbackAccount);
  const isMobile = useIsMobile();
  const isBalanceVisible = useBalanceVisibility(
    (state) => state.isBalanceVisible
  );

  const currencyCode = displayItem?.currency.code ?? null;
  const shouldFetchPrice =
    isOpen && currencyCode !== null && currencyCode !== "TMN";

  const { data: pricesData } = usePricesGetBulkCurrencyPricesNormalized(
    currencyCode
      ? { currency_types: [currencyCode as CurrencyType] }
      : undefined,
    { query: { enabled: shouldFetchPrice } }
  );

  const priceItem =
    pricesData?.data.items.find(
      (item) => item.currency_type === currencyCode
    ) ?? null;
  const currentPrice = priceItem
    ? selectedCurrency === "TMN"
      ? formatIrt(priceItem.price_in_irt)
      : formatUsdt(priceItem.price_in_usdt)
    : null;
  const { open: openFiatDepositMethodModal } = useFiatDepositMethodModal();
  // WALLET_PNL gates the 24h change; CURRENCY_PRICE gates the current price.
  const { isGated: pnlGated } = useFeatureDisabled("WALLET_PNL");
  const { isGated: priceGated } = useFeatureDisabled("CURRENCY_PRICE");

  function navigateTo(href: string) {
    onOpenChange(false);
    router.push(href);
  }

  function handleDeposit() {
    onOpenChange(false);
    if (currencyCode === "TMN" || currencyCode === "IRR") {
      openFiatDepositMethodModal();
      return;
    }
    const currencyQuery =
      currencyCode && currencyCode !== "TMN" && currencyCode !== "IRR"
        ? `?currency=${encodeURIComponent(currencyCode)}`
        : "";
    router.push(`/deposit/crypto${currencyQuery}`);
  }

  /**
   * Loading skeleton: shown while allocation data is in-flight AND we have no
   * fallback to render yet. Once any data is available, we render the real UI.
   */
  if (isLoading && !displayItem) {
    return (
      <DrawerOrModal
        open={isOpen}
        onOpenChange={onOpenChange}
        title="دارایی"
        dialogContentClassName="max-w-md"
      >
        <div className="space-y-5 pb-2">
          <div className="flex flex-col items-center gap-2 pt-1">
            <Skeleton className="size-16 rounded-full" />
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-4 w-12" />
          </div>
          <div className="rounded-xl bg-muted/30 p-4 text-center">
            <Skeleton className="mx-auto h-3 w-12" />
            <Skeleton className="mx-auto mt-2 h-7 w-40" />
            <Skeleton className="mx-auto mt-2 h-4 w-28" />
          </div>
          <Separator />
          <div className="grid grid-cols-3 gap-2">
            <Skeleton className="h-9 rounded-md" />
            <Skeleton className="h-9 rounded-md" />
            <Skeleton className="h-9 rounded-md" />
          </div>
        </div>
      </DrawerOrModal>
    );
  }

  if (!displayItem) return null;

  const { currency } = displayItem;
  const isTMN = currency.code === "TMN";
  // Coin-level capabilities come only on the account row (allocation items
  // don't carry them). Missing flags count as enabled; fiat keeps its own flow.
  const isDepositEnabled =
    isTMN || fallbackAccount?.is_deposit_enabled !== false;
  const isWithdrawEnabled =
    isTMN || fallbackAccount?.is_withdraw_enabled !== false;
  const isTradeEnabled = isTMN || fallbackAccount?.is_trade_enabled !== false;
  const currencyValueLabel = selectedCurrency === "TMN" ? "تومان" : "تتر";

  function getWithdrawPath(): string {
    if (isTMN) return `/withdraw/fiat`;
    const currencyQuery =
      currencyCode && currencyCode !== "TMN" && currencyCode !== "IRR"
        ? `?currency=${encodeURIComponent(currencyCode)}`
        : "";
    return `/withdraw/crypto${currencyQuery}`;
  }

  const balanceWithCode = formatBalanceWithCode(
    displayItem.available,
    currency.code,
    currency.precision
  );

  const showBlocked = hasBlockedBalance(
    displayItem.blocked,
    currency.precision
  );
  const blockedWithCode = formatBalanceWithCode(
    displayItem.blocked,
    currency.code,
    currency.precision
  );

  const valueDisplay =
    selectedCurrency === "TMN"
      ? formatIrt(displayItem.value_in_irt)
      : formatUsdt(displayItem.value_in_usdt);

  const changeRaw = displayItem.change_24h_percent ?? null;
  const changePercent = formatSignedPercentString(changeRaw);
  const isPositive = decimalize(changeRaw).gte(0);

  // `value` is today's value, so the change is value - value / (1 + p/100),
  // i.e. value * p / (100 + p) — not value * p / 100, which overstates gains
  // and understates losses. In the selected currency, like the value above.
  const currentValue = decimalize(
    selectedCurrency === "TMN"
      ? displayItem.value_in_irt
      : displayItem.value_in_usdt
  );
  const changeBase = decimalize(100).plus(decimalize(changeRaw));
  const changeAmountRaw = changeBase.gt(0)
    ? currentValue.mul(decimalize(changeRaw)).div(changeBase).toFixed()
    : null;
  const changeAmount =
    changeAmountRaw === null
      ? "–"
      : selectedCurrency === "TMN"
        ? formatIrt(changeAmountRaw)
        : formatUsdt(changeAmountRaw);

  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={onOpenChange}
      title={isMobile ? undefined : "دارایی"}
      dialogContentClassName="max-w-md"
    >
      <div className="space-y-5 pb-2">
        {/* Coin logo + name */}
        <div className="flex flex-col items-center gap-2 pt-1">
          <CoinLogo logoPath={currency.logo_url} code={currency.code} />
          <p className="text-center text-xl font-bold text-foreground">
            {currency.persian_name}
          </p>
        </div>

        {/* Balance section: code + amount, then value with currency label */}
        <div className="px-4 text-center">
          <p className="text-xs text-muted-foreground">موجودی</p>
          <p className="mt-1 text-xl font-bold text-primary">
            {isBalanceVisible ? valueDisplay : "***"}{" "}
            <span className="text-xs text-muted-foreground">
              {currencyValueLabel}
            </span>
          </p>
          {currency.code !== "TMN" && (
            <p className="mt-1 text-base font-medium text-foreground" dir="ltr">
              {isBalanceVisible
                ? balanceWithCode
                : maskBalance("", currency.code)}
            </p>
          )}
        </div>

        {/* Available vs blocked split — only when something is blocked */}
        {showBlocked && (
          <div className="space-y-2 rounded-xl bg-muted/30 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                قابل استفاده
              </span>
              <span className="text-xs font-medium text-foreground" dir="ltr">
                {isBalanceVisible
                  ? balanceWithCode
                  : maskBalance("", currency.code)}
              </span>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Lock className="size-3" />
                مسدود
                <BlockedBalanceHint assetCode={currency.code} />
              </span>
              <span className="text-xs font-medium text-foreground" dir="ltr">
                {isBalanceVisible
                  ? blockedWithCode
                  : maskBalance("", currency.code)}
              </span>
            </div>
          </div>
        )}

        {/* Price info rows */}
        {currency.code !== "TMN" && (
          <>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-xs text-muted-foreground">قیمت فعلی</span>
                <span className="text-xs font-medium text-muted-foreground">
                  {priceGated
                    ? "-"
                    : currentPrice !== null
                      ? `${currentPrice} ${currencyValueLabel}`
                      : "–"}
                </span>
              </div>

              {changeRaw !== null && (
                <>
                  <Separator />
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-xs text-muted-foreground">
                      تغییرات امروز
                    </span>
                    {pnlGated ? (
                      <p className="mt-1 text-sm text-muted-foreground">-</p>
                    ) : (
                      <div className="flex items-center gap-1">
                        <p
                          className={cn(
                            "mt-1 text-sm",
                            !isBalanceVisible
                              ? "text-muted-foreground"
                              : isPositive
                                ? "text-emerald-500"
                                : "text-destructive"
                          )}
                          dir="ltr"
                        >
                          {isBalanceVisible ? changeAmount : "***"}
                        </p>
                        {isBalanceVisible &&
                          (isPositive ? (
                            <TrendingUp className="size-4 shrink-0 text-emerald-500" />
                          ) : (
                            <TrendingDown className="size-4 shrink-0 text-destructive" />
                          ))}
                        <p
                          dir="ltr"
                          className={cn(
                            "mt-1 text-sm",
                            !isBalanceVisible
                              ? "text-muted-foreground"
                              : isPositive
                                ? "text-emerald-500"
                                : "text-destructive"
                          )}
                        >
                          {isBalanceVisible ? changePercent : "***"}
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </>
        )}

        {/* Action buttons */}
        <div className="grid grid-cols-3 gap-2">
          <FeatureGate
            feature={
              currency.code === "TMN" ? "DEPOSIT_FIAT" : "DEPOSIT_CRYPTO"
            }
          >
            {({ displayType }) => (
              <AssetActionButton
                label="واریز"
                icon={
                  <ArrowDownLeft className="size-8 stroke-1 text-orange-500" />
                }
                disabled={displayType === "DISABLED" || !isDepositEnabled}
                onClick={handleDeposit}
                analyticsId="wallet-asset-detail-action-btn-start-deposit"
                assetCode={currency.code}
              />
            )}
          </FeatureGate>
          <FeatureGate
            feature={
              currency.code === "TMN" ? "WITHDRAWAL_FIAT" : "WITHDRAWAL_CRYPTO"
            }
          >
            {({ displayType }) => (
              <AssetActionButton
                label="برداشت"
                icon={
                  <ArrowUpLeft className="size-8 stroke-1 text-orange-500" />
                }
                disabled={displayType === "DISABLED" || !isWithdrawEnabled}
                onClick={() => navigateTo(getWithdrawPath())}
                analyticsId="wallet-asset-detail-action-btn-start-withdraw"
                assetCode={currency.code}
              />
            )}
          </FeatureGate>
          <FeatureGate feature="TRADE_SIMPLE">
            {({ displayType }) => (
              <AssetActionButton
                label="معامله آنی"
                icon={<TradeIcon className="size-8 text-orange-500" />}
                disabled={displayType === "DISABLED" || !isTradeEnabled}
                onClick={() =>
                  navigateTo(
                    buildTradeHrefFromAsset(
                      currency.code,
                      selectedCurrency,
                      "market"
                    )
                  )
                }
                analyticsId="wallet-asset-detail-action-btn-start-trade"
                assetCode={currency.code}
              />
            )}
          </FeatureGate>
        </div>
      </div>
    </DrawerOrModal>
  );
}
