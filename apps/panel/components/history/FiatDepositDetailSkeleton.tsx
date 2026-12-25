import React from "react";
import { Skeleton } from "@narbit/uikit";
import { SuccessCardDecoration } from "./SuccessCardDecoration";

const DETAIL_ROW_COUNT = 5;

export function FiatDepositDetailSkeleton() {
  return (
    <>
      <SuccessCardDecoration />

      {/* Status block — mirrors success icon + title + description */}
      <div className="relative z-10 mt-10 flex flex-col items-center gap-4 py-4 md:mt-0">
        <Skeleton className="size-16 shrink-0 rounded-full" />
        <div className="flex w-full flex-col items-center gap-2">
          <Skeleton className="h-7 w-24 rounded-md" />
          <Skeleton className="h-8 w-full max-w-[260px] rounded-md" />
        </div>
      </div>

      {/* Detail block — mirrors primary-foreground card + row dividers */}
      <div className="relative z-10 mx-auto flex w-full max-w-[296px] flex-col gap-4 rounded-xl bg-primary-foreground p-4">
        {Array.from({ length: DETAIL_ROW_COUNT }, (_, idx) => (
          <React.Fragment key={idx}>
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-4 w-16 rounded-md" />
              <Skeleton className="h-4 w-28 rounded-md" />
            </div>
            {idx < DETAIL_ROW_COUNT - 1 ? (
              <div className="h-px w-full bg-border" />
            ) : null}
          </React.Fragment>
        ))}
      </div>

      {/* Support note */}
      <Skeleton className="relative z-10 mx-auto h-4 w-44 rounded-md" />

      {/* Action buttons */}
      <div className="relative z-10 mt-auto flex flex-col gap-2.5 md:mt-4">
        <Skeleton className="h-14 w-full rounded-xl" />
        <Skeleton className="h-14 w-full rounded-xl" />
      </div>
    </>
  );
}
