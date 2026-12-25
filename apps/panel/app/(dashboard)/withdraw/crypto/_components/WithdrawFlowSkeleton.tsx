import React from "react";
import { Skeleton } from "@narbit/uikit";
import type { CryptoWithdrawStepId } from "../_data/types";

/**
 * Mirrors `WithdrawDetail`'s layout (pickers, amount box, address, summary) so
 * the lazy chunk swaps in without moving anything. Used as the dynamic import
 * fallback and as the body of `WithdrawFlowSkeleton` for detail deep links.
 */
export function WithdrawDetailSkeleton() {
  return (
    <div
      className="relative flex w-full flex-col items-center pb-[177px] lg:pb-0"
      aria-busy="true"
    >
      <div className="flex w-full gap-x-4">
        {[0, 1].map((index) => (
          <div key={index} className="flex-1">
            <Skeleton className="h-5 w-16" />
            <Skeleton className="mt-2 h-10 w-full rounded-md" />
          </div>
        ))}
      </div>

      <div className="mt-4 w-full rounded-2xl bg-primary-foreground p-6">
        <div className="flex w-full items-center justify-between">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-4 w-28" />
        </div>
        <Skeleton className="mt-2 h-10 w-full rounded-lg" />
        <div className="mt-6 flex flex-col gap-2">
          <Skeleton className="my-2 h-1 w-full rounded-full" />
          <Skeleton className="mt-1 h-3.5 w-full" />
        </div>
      </div>

      <div className="mt-4 w-full">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="mt-2 h-10 w-full rounded-md" />
      </div>

      <div className="fixed right-0 bottom-0 z-2 w-full bg-background px-4 py-4 lg:static lg:px-0">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="flex w-full items-center justify-between py-2"
          >
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-24" />
          </div>
        ))}
        <Skeleton className="mt-2 h-10 w-full rounded-md" />
      </div>
    </div>
  );
}

function WithdrawListSkeleton() {
  return (
    <div className="flex w-full flex-col gap-2">
      <Skeleton className="h-10 w-full rounded-md" />
      <Skeleton className="h-16 w-full rounded-lg" />
      <Skeleton className="h-16 w-full rounded-lg" />
      <Skeleton className="h-16 w-full rounded-lg" />
    </div>
  );
}

/**
 * Mirrors `CryptoFlowShell` (back row, header, progress bar, step body) so the
 * wizard does not shift when it mounts. Shared by the route `loading.tsx` and
 * the provider's initial load (profile + options, before the deep link or the
 * low-balance gate has resolved which step to show). `step` picks the body
 * shape the flow is expected to land on.
 */
export function WithdrawFlowSkeleton({
  step = "currency",
  className = "w-full lg:w-[510px] lg:mt-8 p-4 lg:p-0",
}: {
  step?: CryptoWithdrawStepId;
  className?: string;
}) {
  return (
    <div className={className} aria-busy="true">
      <div className="flex w-full items-center justify-between">
        <Skeleton className="h-6 w-20" />
      </div>
      <div className="mt-4 min-h-[40vh] w-full bg-background lg:rounded-3xl lg:p-6">
        <div className="flex items-center gap-x-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-5 w-8" />
        </div>
        <Skeleton className="mt-2 h-4 w-64" />
        <div className="mt-3 w-full">
          <Skeleton className="h-2 w-full rounded-full" />
        </div>
        <div className="mt-4 w-full">
          {step === "withdraw_detail" ? (
            <WithdrawDetailSkeleton />
          ) : (
            <WithdrawListSkeleton />
          )}
        </div>
      </div>
    </div>
  );
}
