"use client";

import React, { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import {
  useLedgerGetPortfolioStatsNormalized,
  useLedgerListAllUserAccountsNormalized,
  useLedgerGetAllocationNormalized,
  useLedgerGetPortfolioHistoryNormalized,
  type AccountWithValuationNormalized,
} from "@narbit/data/hooks";
import { ListUserAccountsSortColumn, SortOrderType } from "@narbit/data/model";
import { useAuthStore } from "@/lib/auth";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import { useFeatureDisabled } from "@/lib/features";
import { decimalize, matchesCurrencySearch } from "@narbit/utils";
import { WalletOverviewCard } from "./_components/wallet-overview-card";
import { WalletAssetsTable } from "./_components/wallet-assets-table";
import type { WalletSortOption } from "./_components/wallet-filter-modal";
import { WalletShortcuts } from "./_components/wallet-shortcuts";
import { sumBlockedValue } from "./_components/blocked-value";
import {
  useWalletDepositTypeModal,
  useWalletWithdrawTypeModal,
} from "@/components/wallet-transfer-type";
import { cn } from "@narbit/uikit";
import { useBalanceVisibility } from "@/lib/balance-visibility";
import { ALERT_ANCHOR } from "@/lib/announcements/anchor-keys";

const WalletHistoryChart = dynamic(
  () =>
    import("./_components/wallet-history-chart").then(
      (m) => m.WalletHistoryChart
    ),
  { ssr: false }
);

const WalletChartsModal = dynamic(
  () =>
    import("./_components/wallet-charts-modal").then(
      (m) => m.WalletChartsModal
    ),
  { ssr: false }
);

const WalletAssetDetailModal = dynamic(
  () =>
    import("./_components/wallet-asset-detail-modal").then(
      (m) => m.WalletAssetDetailModal
    ),
  { ssr: false }
);

const WalletCurrencyModal = dynamic(
  () =>
    import("./_components/wallet-currency-modal").then(
      (m) => m.WalletCurrencyModal
    ),
  { ssr: false }
);

const WalletFilterModal = dynamic(
  () =>
    import("./_components/wallet-filter-modal").then(
      (m) => m.WalletFilterModal
    ),
  { ssr: false }
);

function sortOptionToColumn(
  option: WalletSortOption,
  selectedCurrency: "TMN" | "USDT"
): { column: ListUserAccountsSortColumn; order: SortOrderType } {
  if (option === "change") {
    return {
      column: ListUserAccountsSortColumn.change_24h_percent,
      order: SortOrderType.DESCENDING,
    };
  }
  return {
    column:
      selectedCurrency === "USDT"
        ? ListUserAccountsSortColumn.value_in_usdt
        : ListUserAccountsSortColumn.value_in_irr,
    order: SortOrderType.DESCENDING,
  };
}

type WalletAccount = AccountWithValuationNormalized;

export function WalletClient({
  serverUserUuid = "",
}: {
  /** Session user uuid from RSC — aligns query keys before auth store hydrates. */
  serverUserUuid?: string;
  /**
   * Prefetch empty signal from RSC. Kept for page.tsx call-site compat; assets
   * loading/empty is driven only by the accounts query (incl. dehydrated cache)
   * so we never flash Empty before hydrate.
   */
  accountsEmptyFromServer?: boolean | null;
}) {
  // WALLET_PNL gates the portfolio history chart (empty state when disabled).
  const { isGated: pnlGated } = useFeatureDisabled("WALLET_PNL");
  const [selectedCurrency, setSelectedCurrency] = useState<"TMN" | "USDT">(
    "TMN"
  );
  const isBalanceVisible = useBalanceVisibility(
    (state) => state.isBalanceVisible
  );
  const toggleBalanceVisibility = useBalanceVisibility(
    (state) => state.toggleBalanceVisibility
  );
  const [sortColumn, setSortColumn] = useState<string>(
    ListUserAccountsSortColumn.value_in_irr
  );
  const [sortOrder, setSortOrder] = useState<"ASCENDING" | "DESCENDING">(
    SortOrderType.DESCENDING
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSortOption, setFilterSortOption] =
    useState<WalletSortOption>("default");
  const [hideSmallAssets, setHideSmallAssets] = useState(false);
  const [selectedDays, setSelectedDays] = useState(7);

  const [currencyModalOpen, setCurrencyModalOpen] = useState(false);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [chartsModalOpen, setChartsModalOpen] = useState(false);
  const { open: openDepositTypeModal } = useWalletDepositTypeModal();
  const { open: openWithdrawTypeModal } = useWalletWithdrawTypeModal();
  const [selectedAccount, setSelectedAccount] = useState<WalletAccount | null>(
    null
  );
  const [selectedCurrencyCode, setSelectedCurrencyCode] = useState<
    string | null
  >(null);

  const userUuid =
    useAuthStore((s) => s.user?.id) ?? getStoredUserUuid() ?? serverUserUuid;

  const statsQuery = useLedgerGetPortfolioStatsNormalized(userUuid, undefined, {
    query: {
      enabled: Boolean(userUuid),
      queryKey: ["portfolio-stats", userUuid],
    },
  });

  // All pages: the API returns 20 accounts by default, the table has no
  // paging, and the locked total must see every account.
  const accountsQuery = useLedgerListAllUserAccountsNormalized(
    userUuid,
    {
      sort_column: sortColumn as ListUserAccountsSortColumn,
      sort_order: sortOrder,
    },
    {
      query: {
        enabled: Boolean(userUuid),
        queryKey: ["accounts", userUuid, sortColumn, sortOrder],
      },
    }
  );

  const allocQuery = useLedgerGetAllocationNormalized(userUuid, undefined, {
    query: {
      enabled: Boolean(userUuid),
      queryKey: ["allocation", userUuid],
    },
  });

  const historyQuery = useLedgerGetPortfolioHistoryNormalized(
    userUuid,
    { days: selectedDays },
    {
      query: {
        enabled: Boolean(userUuid),
        queryKey: ["portfolio-history", userUuid, selectedDays],
      },
    }
  );

  const stats = statsQuery.data?.data;
  const allocData = allocQuery.data?.data;
  const historyData = historyQuery.data?.data;
  // Only trust the query (incl. dehydrated cache). Do not paint Empty from an
  // RSC empty flag — that flashed Empty on funded wallets when hydrate lagged.
  const allAccounts = accountsQuery.data?.data?.accounts;

  // `undefined` = still loading. Empty only after query resolves to [].
  const accountsLoading = allAccounts === undefined && !accountsQuery.isError;

  const filteredAccounts = useMemo(() => {
    if (!allAccounts) return undefined;
    let result = allAccounts;
    if (hideSmallAssets) {
      // Count blocked too: an asset fully locked in open orders is not "small".
      result = result.filter((a) =>
        decimalize(a.available).plus(decimalize(a.blocked)).gte("0.0001")
      );
    }
    if (searchQuery.trim()) {
      result = result.filter((a) =>
        matchesCurrencySearch(a.currency, searchQuery)
      );
    }
    return result;
  }, [allAccounts, hideSmallAssets, searchQuery]);

  // Total locked value in the selected currency. Always sums the full list so
  // search / "hide small" filters don't change the banner.
  const totalBlockedValue = useMemo(
    () => allAccounts && sumBlockedValue(allAccounts, selectedCurrency),
    [allAccounts, selectedCurrency]
  );

  const selectedAllocationItem = useMemo(() => {
    if (!selectedCurrencyCode || !allocData?.accounts) return null;
    return (
      allocData.accounts.find(
        (a) => a.currency.code === selectedCurrencyCode
      ) ?? null
    );
  }, [selectedCurrencyCode, allocData]);

  function handleFilterSortChange(option: WalletSortOption) {
    setFilterSortOption(option);
    const params = sortOptionToColumn(option, selectedCurrency);
    setSortColumn(params.column);
    setSortOrder(params.order);
  }

  function handleAssetClick(account: WalletAccount) {
    setSelectedAccount(account);
    setSelectedCurrencyCode(account.currency.code);
  }

  return (
    <div className="mx-auto mt-8 w-full max-w-[1040px] px-4 lg:pb-4">
      {/* Top row: history chart (desktop left) + overview-with-donut card (right) */}
      <div
        className={cn(
          "mb-4 grid grid-cols-1 gap-4 sm:mb-5",
          pnlGated ? "lg:grid-cols-3" : "lg:grid-cols-5"
        )}
      >
        {/* Right column (desktop) / top (mobile): donut + overview combined */}
        <WalletOverviewCard
          stats={stats}
          totalBlockedValue={totalBlockedValue}
          isLoading={statsQuery.isLoading}
          isError={statsQuery.isError}
          selectedCurrency={selectedCurrency}
          isBalanceVisible={isBalanceVisible}
          onToggleVisibility={toggleBalanceVisibility}
          onOpenCurrencyModal={() => setCurrencyModalOpen(true)}
          onDepositClick={openDepositTypeModal}
          onWithdrawClick={openWithdrawTypeModal}
          allocationData={allocData}
          isAllocationLoading={allocQuery.isLoading}
          isAllocationError={allocQuery.isError}
          onAllocationRetry={() => void allocQuery.refetch()}
        />

        {/* Left column (desktop only): area chart – the wallet PnL widget.
            Gated by WALLET_PNL: empty state when disabled/hidden. */}
        <div className="relative col-span-2 hidden lg:block">
          {pnlGated ? (
            <></>
          ) : (
            <WalletHistoryChart
              historyData={historyData}
              isHistoryLoading={historyQuery.isLoading}
              isHistoryError={historyQuery.isError}
              onHistoryRetry={() => void historyQuery.refetch()}
              selectedCurrency={selectedCurrency}
              selectedDays={selectedDays}
              onDaysChange={setSelectedDays}
              className="h-full"
            />
          )}
        </div>
      </div>

      {/* Mobile shortcuts row */}
      <div className="mb-6 lg:hidden">
        <WalletShortcuts onChartsClick={() => setChartsModalOpen(true)} />
      </div>

      {/* Assets table */}
      <div data-alert-anchor={ALERT_ANCHOR.WALLET_ASSETS_TABLE}>
        <WalletAssetsTable
          accounts={filteredAccounts}
          isLoading={accountsLoading}
          isError={accountsQuery.isError}
          onRetry={() => void accountsQuery.refetch()}
          selectedCurrency={selectedCurrency}
          isBalanceVisible={isBalanceVisible}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onFilterClick={() => setFilterModalOpen(true)}
          onAssetClick={handleAssetClick}
          onDepositClick={openDepositTypeModal}
        />
      </div>

      {/* Modals */}
      <WalletCurrencyModal
        open={currencyModalOpen}
        onOpenChange={setCurrencyModalOpen}
        selectedCurrency={selectedCurrency}
        onSelectCurrency={setSelectedCurrency}
      />
      <WalletFilterModal
        open={filterModalOpen}
        onOpenChange={setFilterModalOpen}
        sortOption={filterSortOption}
        onSortChange={handleFilterSortChange}
        hideSmall={hideSmallAssets}
        onHideSmallChange={setHideSmallAssets}
      />
      <WalletAssetDetailModal
        allocationItem={selectedAllocationItem}
        fallbackAccount={selectedAccount}
        isOpen={selectedAccount !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedAccount(null);
            setSelectedCurrencyCode(null);
          }
        }}
        selectedCurrency={selectedCurrency}
        isLoading={allocQuery.isLoading}
      />
      <WalletChartsModal
        open={chartsModalOpen}
        onOpenChange={setChartsModalOpen}
        allocationData={allocData}
        historyData={historyData}
        isAllocationLoading={allocQuery.isLoading}
        isAllocationError={allocQuery.isError}
        isHistoryLoading={historyQuery.isLoading}
        isHistoryError={historyQuery.isError}
        onAllocationRetry={() => void allocQuery.refetch()}
        onHistoryRetry={() => void historyQuery.refetch()}
        isBalanceVisible={isBalanceVisible}
        selectedCurrency={selectedCurrency}
        selectedDays={selectedDays}
        onDaysChange={setSelectedDays}
      />
    </div>
  );
}
