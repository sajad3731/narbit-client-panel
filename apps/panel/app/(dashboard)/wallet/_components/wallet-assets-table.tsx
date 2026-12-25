"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  SearchBar,
  Alert,
  AlertDescription,
  AlertTitle,
  cn,
} from "@narbit/uikit";
import {
  Settings2,
  EllipsisVertical,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import type { AccountWithValuationNormalized } from "@narbit/data/hooks";
import { decimalize, formatIrt } from "@narbit/utils";
import { RemoteLogoImage } from "@/components/remote-logo-image";
import { useFiatDepositMethodModal } from "@/components/fiat-deposit-method";
import { FeatureButton } from "@/components/features";
import { useFeatureDisabled } from "@/lib/features";
import { AssetsTableSkeleton } from "./wallet-skeletons";
import { WalletAssetsEmptyContent } from "./wallet-assets-empty";
import {
  formatUsdt,
  maskBalance,
  formatBalanceWithCode,
  formatSignedPercentString,
  maskPercent,
} from "./formatters";
import { buildTradeHrefFromAsset } from "@/lib/trade-href";
import { BlockedBalanceLine } from "./blocked-balance-info";

interface WalletAssetsTableProps {
  accounts: AccountWithValuationNormalized[] | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  selectedCurrency: "TMN" | "USDT";
  isBalanceVisible: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onFilterClick: () => void;
  onAssetClick: (account: AccountWithValuationNormalized) => void;
  onDepositClick: () => void;
}

function CoinAvatar({
  logoPath,
  code,
}: {
  logoPath: string | null | undefined;
  code: string;
}) {
  return (
    <RemoteLogoImage src={logoPath} alt={code} size={24} fallbackText={code} />
  );
}

export function WalletAssetsTable({
  accounts,
  isLoading,
  isError,
  onRetry,
  selectedCurrency,
  isBalanceVisible,
  searchQuery,
  onSearchChange,
  onFilterClick,
  onAssetClick,
  onDepositClick,
}: WalletAssetsTableProps) {
  const router = useRouter();
  const { open: openFiatDepositMethodModal } = useFiatDepositMethodModal();
  // WALLET_PNL gates the 24h change % column (replaced with "-" when disabled).
  const { isGated: pnlGated } = useFeatureDisabled("WALLET_PNL");

  const valueCurrencyLabel = selectedCurrency === "TMN" ? "تومان" : "تتر";

  function isFiatCurrency(code: string): boolean {
    return code === "TMN" || code === "IRR";
  }

  /**
   * The row already names the asset, so carry it into the flow: with a
   * currency and no chain, both crypto wizards preselect the first active
   * network and open on their final step (see _shared/crypto-flow/url-state).
   */
  function cryptoFlowHref(path: string, code: string): string {
    return `${path}?currency=${encodeURIComponent(code)}`;
  }

  function handleDeposit(account: AccountWithValuationNormalized) {
    const code = account.currency.code;
    if (isFiatCurrency(code)) {
      openFiatDepositMethodModal();
      return;
    }
    router.push(cryptoFlowHref("/deposit/crypto", code));
  }

  function handleWithdrawal(account: AccountWithValuationNormalized) {
    const code = account.currency.code;
    if (isFiatCurrency(code)) {
      router.push(`/withdraw/fiat`);
      return;
    }
    router.push(cryptoFlowHref("/withdraw/crypto", code));
  }

  function handleTrade(account: AccountWithValuationNormalized) {
    router.push(
      buildTradeHrefFromAsset(account.currency.code, selectedCurrency)
    );
  }

  function formatValueNumber(account: AccountWithValuationNormalized): string {
    if (selectedCurrency === "TMN") return formatIrt(account.value_in_irt);
    return formatUsdt(account.value_in_usdt);
  }

  function formatValueWithLabel(
    account: AccountWithValuationNormalized
  ): string {
    return `${formatValueNumber(account)} ${valueCurrencyLabel}`;
  }

  function formatAvailableWithCode(
    account: AccountWithValuationNormalized
  ): string {
    if (!isBalanceVisible) return maskBalance("", account.currency.code);
    return formatBalanceWithCode(
      account.available,
      account.currency.code,
      account.currency.precision
    );
  }

  function renderBlocked(
    account: AccountWithValuationNormalized,
    className?: string
  ) {
    return (
      <BlockedBalanceLine
        blocked={account.blocked}
        currencyCode={account.currency.code}
        precision={account.currency.precision}
        isBalanceVisible={isBalanceVisible}
        className={className}
      />
    );
  }

  const change24h = (account: AccountWithValuationNormalized) =>
    pnlGated
      ? "-"
      : isBalanceVisible
        ? formatSignedPercentString(account.change_24h_percent)
        : maskPercent();
  const isPositive = (account: AccountWithValuationNormalized) =>
    decimalize(account.change_24h_percent).gte(0);

  // TMN is pinned to the top of the list rather than sorted with the rest.
  //
  // The desktop table renders it as a dedicated first row, so it also needs to
  // come *out* of the list the table then maps over — otherwise it would show
  // twice. Derive both views instead of reassigning `accounts` in place: the
  // mobile card list has no pinned row and needs the full list back, and the
  // old in-place removal is exactly why Toman never appeared on mobile.
  const tmnIndex = accounts
    ? accounts.findIndex((acc) => acc.currency.code === "TMN")
    : -1;
  const tmnAccount: AccountWithValuationNormalized | undefined =
    tmnIndex === -1 ? undefined : accounts![tmnIndex];

  /** Everything except TMN — the desktop table's pinned row covers that. */
  const otherAccounts =
    tmnIndex === -1
      ? accounts
      : accounts!.slice(0, tmnIndex).concat(accounts!.slice(tmnIndex + 1));

  /** Single flat list, TMN first, for the mobile cards. */
  const mobileAccounts =
    tmnAccount && otherAccounts ? [tmnAccount, ...otherAccounts] : accounts;

  return (
    <div className="min-h-80 rounded-2xl bg-background">
      <div className="space-y-4 p-0 sm:p-6 md:p-4">
        {/* Header: filter icon + title */}
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-foreground">دارایی‌ها</h2>
          <div className="flex items-center gap-2">
            {/* Search */}
            <SearchBar
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="جستجو"
              dir="rtl"
              clearAriaLabel="Clear search"
              id="wallet-assets-search-input-search-assets"
              data-attr="wallet-assets-search-input-search-assets"
            />
            <Button
              variant="ghost"
              size="icon"
              aria-label="فیلتر"
              onClick={onFilterClick}
              data-attr="wallet-assets-filter-btn-open-filters"
              id="wallet-assets-filter-btn-open-filters"
            >
              <Settings2 className="size-5 text-muted-foreground" />
            </Button>
          </div>
        </div>

        {/* Error state */}
        {isError && (
          <Alert variant="destructive">
            <AlertTriangle className="size-4" />
            <AlertTitle>خطا در دریافت دارایی‌ها</AlertTitle>
            <AlertDescription className="flex items-center justify-between gap-2">
              <span>لطفاً دوباره تلاش کنید.</span>
              <Button
                variant="outline"
                size="sm"
                onClick={onRetry}
                data-attr="wallet-assets-retry-btn-retry-assets"
                id="wallet-assets-retry-btn-retry-assets"
              >
                <RefreshCw className="me-1 size-3" />
                تلاش مجدد
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Loading: explicit flag OR accounts still unknown (undefined) */}
        {(isLoading || (!isError && accounts === undefined)) && (
          <AssetsTableSkeleton rows={4} withShell={false} showToolbar={false} />
        )}

        {/* Empty only when accounts are known ([]) — never when undefined */}
        {!isLoading &&
          !isError &&
          otherAccounts !== undefined &&
          otherAccounts.length === 0 &&
          tmnAccount === undefined && (
            <WalletAssetsEmptyContent onDepositClick={onDepositClick} />
          )}

        {/* Data */}
        {!isLoading &&
          !isError &&
          otherAccounts !== undefined &&
          (otherAccounts.length > 0 || tmnAccount) && (
            <>
              {/* Desktop table */}
              <div className="hidden sm:block">
                <div className="border-b border-border pb-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    {/* رمزارز */}
                    <div className="flex flex-1 items-center gap-1 text-right">
                      رمزارز
                    </div>
                    {/* موجودی */}
                    <div className="flex w-48 items-center gap-1 text-right">
                      موجودی
                    </div>
                    {/* ارزش دارایی */}
                    <div className="flex w-40 items-center gap-1 text-right">
                      ارزش دارایی
                    </div>
                    {/* تغییرات ۲۴ ساعت */}
                    <div className="flex w-32 items-center gap-1 text-right">
                      تغییرات ۲۴ ساعت
                    </div>
                    {/* عملیات */}
                    <div className="w-56" />
                  </div>
                </div>

                <div className="divide-y divide-border/50">
                  {tmnAccount && (
                    <div
                      key={tmnAccount.account_uuid}
                      className="flex cursor-pointer items-center gap-2 py-4 transition-colors hover:bg-muted/30"
                      onClick={() => onAssetClick(tmnAccount)}
                      data-attr="wallet-assets-row-open-asset-detail"
                      id={`wallet-assets-row-open-asset-detail-${tmnAccount.currency.code.toLowerCase()}`}
                      data-ph-capture-attribute-asset={tmnAccount.currency.code}
                    >
                      {/* رمزارز */}
                      <div className="flex flex-1 items-center gap-2">
                        <CoinAvatar
                          logoPath={tmnAccount.currency.logo_url}
                          code={tmnAccount.currency.code}
                        />
                        <p className="text-xs font-medium text-foreground">
                          {tmnAccount.currency.persian_name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {tmnAccount.currency.code}
                        </p>
                      </div>
                      {/* موجودی – e.g. "TMN ۲۵۴,۲۱۶,۱۳۷" */}
                      <div className="flex w-48 flex-col items-start gap-0.5 text-right text-sm text-foreground">
                        <span>{formatAvailableWithCode(tmnAccount)}</span>
                        {renderBlocked(tmnAccount)}
                      </div>
                      {/* ارزش دارایی – e.g. "۲۵۴ تومان" */}
                      <div className="w-40 text-right text-sm text-foreground">
                        {isBalanceVisible
                          ? formatValueWithLabel(tmnAccount)
                          : maskBalance("", valueCurrencyLabel)}
                      </div>
                      {/* تغییرات ۲۴ ساعت */}
                      <div
                        className={cn(
                          "w-32 text-right text-sm font-semibold",
                          !isBalanceVisible || pnlGated
                            ? "text-muted-foreground"
                            : isPositive(tmnAccount)
                              ? "text-emerald-500"
                              : "text-red-500"
                        )}
                        style={{ direction: "ltr" }}
                      >
                        {change24h(tmnAccount)}
                      </div>
                      <div
                        className="flex w-56 items-center justify-end gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <FeatureButton
                          feature="TRADE_SIMPLE"
                          variant="secondary"
                          size="sm"
                          disabled={tmnAccount.is_trade_enabled === false}
                          onClick={() => handleTrade(tmnAccount)}
                          data-attr="wallet-assets-row-btn-trade-asset"
                          id={`wallet-assets-row-btn-trade-asset-${tmnAccount.currency.code.toLowerCase()}`}
                          data-ph-capture-attribute-asset={
                            tmnAccount.currency.code
                          }
                        >
                          معامله
                        </FeatureButton>
                        <FeatureButton
                          feature="DEPOSIT_FIAT"
                          variant="secondary"
                          size="sm"
                          onClick={() => handleDeposit(tmnAccount)}
                          data-attr="wallet-assets-row-btn-deposit-asset"
                          id={`wallet-assets-row-btn-deposit-asset-${tmnAccount.currency.code.toLowerCase()}`}
                          data-ph-capture-attribute-asset={
                            tmnAccount.currency.code
                          }
                        >
                          واریز
                        </FeatureButton>
                        <FeatureButton
                          feature="WITHDRAWAL_FIAT"
                          variant="secondary"
                          size="sm"
                          onClick={() => handleWithdrawal(tmnAccount)}
                          data-attr="wallet-assets-row-btn-withdraw-asset"
                          id={`wallet-assets-row-btn-withdraw-asset-${tmnAccount.currency.code.toLowerCase()}`}
                          data-ph-capture-attribute-asset={
                            tmnAccount.currency.code
                          }
                        >
                          برداشت
                        </FeatureButton>
                      </div>
                    </div>
                  )}

                  {otherAccounts &&
                    otherAccounts.length > 0 &&
                    otherAccounts.map((account) => (
                      <div
                        key={account.account_uuid}
                        className="flex cursor-pointer items-center gap-2 py-4 transition-colors hover:bg-muted/30"
                        onClick={() => onAssetClick(account)}
                        data-attr="wallet-assets-row-open-asset-detail"
                        id={`wallet-assets-row-open-asset-detail-${account.currency.code.toLowerCase()}`}
                        data-ph-capture-attribute-asset={account.currency.code}
                      >
                        {/* رمزارز */}
                        <div className="flex flex-1 items-center gap-2">
                          <CoinAvatar
                            logoPath={account.currency.logo_url}
                            code={account.currency.code}
                          />
                          <p className="text-xs font-medium text-foreground">
                            {account.currency.persian_name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {account.currency.code}
                          </p>
                        </div>
                        {/* موجودی – e.g. "TMN ۲۵۴,۲۱۶,۱۳۷" */}
                        <div className="flex w-48 flex-col items-start gap-0.5 text-right text-sm text-foreground">
                          <span>{formatAvailableWithCode(account)}</span>
                          {renderBlocked(account)}
                        </div>
                        {/* ارزش دارایی – e.g. "۲۵۴ تومان" */}
                        <div className="w-40 text-right text-sm text-foreground">
                          {isBalanceVisible
                            ? formatValueWithLabel(account)
                            : maskBalance("", valueCurrencyLabel)}
                        </div>
                        {/* تغییرات ۲۴ ساعت */}
                        <div
                          className={cn(
                            "w-32 text-right text-sm font-semibold",
                            !isBalanceVisible || pnlGated
                              ? "text-muted-foreground"
                              : isPositive(account)
                                ? "text-emerald-500"
                                : "text-red-500"
                          )}
                          style={{ direction: "ltr" }}
                        >
                          {change24h(account)}
                        </div>
                        {/* عملیات */}
                        <div
                          className="flex w-56 items-center justify-end gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <FeatureButton
                            feature="TRADE_SIMPLE"
                            variant="secondary"
                            size="sm"
                            disabled={account.is_trade_enabled === false}
                            onClick={() => handleTrade(account)}
                            data-attr="wallet-assets-row-btn-trade-asset"
                            id={`wallet-assets-row-btn-trade-asset-${account.currency.code.toLowerCase()}`}
                            data-ph-capture-attribute-asset={
                              account.currency.code
                            }
                          >
                            معامله
                          </FeatureButton>
                          <FeatureButton
                            feature="DEPOSIT_CRYPTO"
                            variant="secondary"
                            size="sm"
                            disabled={account.is_deposit_enabled === false}
                            onClick={() => handleDeposit(account)}
                            data-attr="wallet-assets-row-btn-deposit-asset"
                            id={`wallet-assets-row-btn-deposit-asset-${account.currency.code.toLowerCase()}`}
                            data-ph-capture-attribute-asset={
                              account.currency.code
                            }
                          >
                            واریز
                          </FeatureButton>
                          <FeatureButton
                            feature="WITHDRAWAL_CRYPTO"
                            variant="secondary"
                            size="sm"
                            disabled={account.is_withdraw_enabled === false}
                            onClick={() => handleWithdrawal(account)}
                            data-attr="wallet-assets-row-btn-withdraw-asset"
                            id={`wallet-assets-row-btn-withdraw-asset-${account.currency.code.toLowerCase()}`}
                            data-ph-capture-attribute-asset={
                              account.currency.code
                            }
                          >
                            برداشت
                          </FeatureButton>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Mobile card list */}
              <div className="space-y-1 sm:hidden">
                {mobileAccounts &&
                  mobileAccounts.length > 0 &&
                  mobileAccounts.map((account) => (
                    <div
                      key={account.account_uuid}
                      className="flex cursor-pointer items-center gap-3 border-b border-border/50 px-2 py-4 transition-colors last:border-b-0 hover:bg-muted/50"
                      onClick={() => onAssetClick(account)}
                      data-attr="wallet-assets-mobile-row-open-asset-detail"
                      id={`wallet-assets-mobile-row-open-asset-detail-${account.currency.code.toLowerCase()}`}
                      data-ph-capture-attribute-asset={account.currency.code}
                    >
                      {/* Coin info – DOM index 0 → visual RIGHT in RTL flex-row */}
                      <div className="flex items-center gap-2">
                        <CoinAvatar
                          logoPath={account.currency.logo_url}
                          code={account.currency.code}
                        />
                        <p className="text-xs font-semibold text-foreground">
                          {account.currency.persian_name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {account.currency.code}
                        </p>
                      </div>

                      {/* Balance/value/change stack – middle */}
                      <div className="flex flex-1 flex-col items-end gap-0.5 text-right">
                        <p className="text-sm font-medium text-foreground">
                          {isBalanceVisible
                            ? formatValueWithLabel(account)
                            : maskBalance("", valueCurrencyLabel)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatAvailableWithCode(account)}
                        </p>
                        {renderBlocked(account)}
                      </div>

                      {/* 3-dot menu – DOM last → visual LEFT in RTL flex-row */}
                      <button
                        type="button"
                        className="shrink-0 text-muted-foreground"
                        onClick={(e) => {
                          e.stopPropagation();
                          onAssetClick(account);
                        }}
                        aria-label="بیشتر"
                        data-attr="wallet-assets-mobile-row-more-btn-open-asset-detail"
                        id={`wallet-assets-mobile-row-more-btn-open-asset-detail-${account.currency.code.toLowerCase()}`}
                        data-ph-capture-attribute-asset={account.currency.code}
                      >
                        <EllipsisVertical className="size-4" />
                      </button>
                    </div>
                  ))}
              </div>
            </>
          )}
      </div>
    </div>
  );
}
