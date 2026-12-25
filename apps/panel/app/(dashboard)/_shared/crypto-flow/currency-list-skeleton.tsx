"use client";

import { Skeleton } from "@narbit/uikit";

/** Matches deposit currency grid cards (2-col mobile / 3-col desktop). */
export function DepositCurrencyListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="flex w-full flex-wrap items-stretch gap-2 lg:gap-3">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="w-[calc(50%-4px)] lg:w-[calc(33.33%-8px)]">
          <div className="flex w-full flex-col items-center gap-y-2 rounded-lg p-4">
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-4 w-16 rounded" />
            <Skeleton className="h-3 w-10 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Matches withdraw currency list rows. */
export function WithdrawCurrencyListSkeleton({
  count = 6,
}: {
  count?: number;
}) {
  return (
    <div className="flex w-full flex-wrap items-stretch gap-2 lg:gap-3">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="w-full">
          <div className="flex w-full items-center justify-between rounded-lg p-4">
            <div className="flex items-center gap-x-2">
              <Skeleton className="h-8 w-8 rounded-full" />
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-x-1">
                  <Skeleton className="h-3 w-16 rounded" />
                  <Skeleton className="h-3 w-8 rounded" />
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <Skeleton className="h-3 w-14 rounded" />
              <Skeleton className="h-3 w-20 rounded" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Matches currency picker modal rows. */
export function CurrencyPickerListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="w-full">
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="flex w-full items-center gap-x-2 border-b border-muted py-6 last:border-none"
        >
          <Skeleton className="h-5 w-5 rounded" />
          <Skeleton className="h-6 w-6 rounded-full" />
          <Skeleton className="h-3 w-20 rounded" />
          <Skeleton className="h-3 w-10 rounded" />
        </div>
      ))}
    </div>
  );
}
