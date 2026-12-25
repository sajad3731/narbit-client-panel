"use client";

import {
  Button,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  cn,
} from "@narbit/uikit";
import { ChevronLeft, Wallet } from "lucide-react";

/**
 * Stable empty-assets copy used for LCP (must match across shell / table).
 * Parent shell provides `min-h-[320px]` — do not stack another 320 here.
 */
export function WalletAssetsEmptyContent({
  className,
  onDepositClick,
}: {
  className?: string;
  onDepositClick?: () => void;
}) {
  return (
    <Empty
      className={cn(
        "min-h-60 flex-1 justify-center border-none p-0 py-10",
        className
      )}
    >
      <EmptyHeader>
        <Wallet className="mb-4 h-10 w-10 stroke-1 text-muted-foreground" />
        <EmptyTitle>کیف پول شما خالی است.</EmptyTitle>
        <EmptyDescription>
          برای شروع، موجودی حساب خود را افزایش دهید.
        </EmptyDescription>
        <Button
          variant={"secondary"}
          className="mt-4"
          onClick={() => {
            if (onDepositClick) {
              onDepositClick();
            }
          }}
          data-attr="wallet-assets-empty-btn-start-first-deposit"
          id="wallet-assets-empty-btn-start-first-deposit"
        >
          واریز به کیف پول
          <ChevronLeft />
        </Button>
      </EmptyHeader>
    </Empty>
  );
}

/**
 * Full assets card empty state — for loading shells / RSC early paint.
 * Outer shell matches AssetsTableSkeleton (`min-h-[320px] rounded-2xl`).
 */
export function WalletAssetsEmptyPanel({
  className,
  showToolbar = true,
}: {
  className?: string;
  showToolbar?: boolean;
}) {
  return (
    <div className={cn("min-h-80 rounded-2xl bg-background", className)}>
      <div className="space-y-4 p-0 sm:p-6 md:p-4">
        {showToolbar ? (
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">
              دارایی‌ها
            </h2>
          </div>
        ) : null}
        <WalletAssetsEmptyContent />
      </div>
    </div>
  );
}
