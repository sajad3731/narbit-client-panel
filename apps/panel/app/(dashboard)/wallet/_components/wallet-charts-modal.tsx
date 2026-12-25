"use client";

import React from "react";
import { Drawer, DrawerContent, DrawerTitle } from "@narbit/uikit";
import { ArrowRight } from "lucide-react";
import { WalletCharts } from "./wallet-charts";
import type {
  GetAllocationNormalized,
  GetPortfolioHistoryNormalized,
} from "@narbit/data/hooks";

interface WalletChartsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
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

export function WalletChartsModal({
  open,
  onOpenChange,
  ...chartsProps
}: WalletChartsModalProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="h-full max-h-dvh rounded-t-none">
        <div className="flex h-full flex-col">
          {/* Custom full-screen header: back arrow + title */}
          <div className="flex items-center gap-2 border-b border-border/40 px-4 py-3">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="بازگشت"
              className="flex size-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted"
              data-attr="wallet-charts-modal-back-btn-close-charts"
              id="wallet-charts-modal-back-btn-close-charts"
            >
              <ArrowRight className="size-5" />
            </button>
            <DrawerTitle className="flex-1 text-right text-base font-semibold">
              نمودارها
            </DrawerTitle>
          </div>

          {/* Stacked charts: donut card on top, history area chart below. */}
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <WalletCharts {...chartsProps} />
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
