"use client";

import React from "react";
import { Card, CardContent } from "@narbit/uikit";
import type {
  GetAllocationNormalized,
  GetPortfolioHistoryNormalized,
} from "@narbit/data/hooks";
import { WalletHistoryChart } from "./wallet-history-chart";
import { WalletAllocationChart } from "./wallet-allocation-chart";

interface WalletChartsProps {
  allocationData: GetAllocationNormalized | undefined;
  historyData: GetPortfolioHistoryNormalized | undefined;
  isAllocationLoading: boolean;
  isAllocationError: boolean;
  isHistoryLoading: boolean;
  isHistoryError: boolean;
  onAllocationRetry: () => void;
  onHistoryRetry: () => void;
  isBalanceVisible: boolean;
  selectedCurrency: "TMN" | "USDT";
  selectedDays: number;
  onDaysChange: (days: number) => void;
}

/**
 * Stacked variant of the wallet charts (used by the mobile full-screen modal).
 * Renders the allocation donut on top and the area history chart below.
 */
export function WalletCharts({
  allocationData,
  historyData,
  isAllocationLoading,
  isAllocationError,
  isHistoryLoading,
  isHistoryError,
  onAllocationRetry,
  onHistoryRetry,
  isBalanceVisible,
  selectedCurrency,
  selectedDays,
  onDaysChange,
}: WalletChartsProps) {
  return (
    <div className="space-y-4">
      <Card className="rounded-2xl border-border/70 bg-card">
        <CardContent className="space-y-4 p-4 sm:p-6">
          <h3 className="text-right text-base font-semibold text-foreground">
            ترکیب دارایی‌ها
          </h3>
          <WalletAllocationChart
            allocationData={allocationData}
            isAllocationLoading={isAllocationLoading}
            isAllocationError={isAllocationError}
            onAllocationRetry={onAllocationRetry}
            isBalanceVisible={isBalanceVisible}
            size={180}
            legendVariant="rows"
          />
        </CardContent>
      </Card>

      <WalletHistoryChart
        historyData={historyData}
        isHistoryLoading={isHistoryLoading}
        isHistoryError={isHistoryError}
        onHistoryRetry={onHistoryRetry}
        selectedCurrency={selectedCurrency}
        selectedDays={selectedDays}
        onDaysChange={onDaysChange}
      />
    </div>
  );
}
