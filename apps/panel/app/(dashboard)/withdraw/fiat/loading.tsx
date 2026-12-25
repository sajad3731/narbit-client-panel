import React from "react";
import { Skeleton } from "@narbit/uikit";

/**
 * Route loading UI. Mirrors the flow shell (back row, header, progress bar,
 * step body) so the wizard does not shift when it mounts. Same frame as the
 * crypto flow's loading state — these two wizards share a layout.
 */
export default function WithdrawFiatLoading() {
  return (
    <div className="w-full">
      <div className="mx-auto w-full max-w-[510px] p-4 lg:mt-8 lg:p-0">
        <div className="flex w-full items-center justify-between">
          <Skeleton className="h-6 w-20" />
        </div>
        <div className="mt-4 w-full bg-background lg:rounded-3xl lg:p-6">
          <div className="flex items-center gap-x-2">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-5 w-8" />
          </div>
          <Skeleton className="mt-2 h-4 w-64" />
          <div className="mt-3 w-full">
            <Skeleton className="h-2 w-full rounded-full" />
          </div>
          <div className="mt-4 flex w-full flex-col gap-2">
            <Skeleton className="h-10 w-full rounded-md" />
            <Skeleton className="h-16 w-full rounded-lg" />
            <Skeleton className="h-16 w-full rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
