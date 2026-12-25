import React from "react";
import { Skeleton } from "@narbit/uikit";

const CARD_COUNT = 2;

function BankAccountCardSkeleton() {
  return (
    <div
      className="relative isolate min-h-[148px] overflow-hidden rounded-2xl bg-primary-foreground"
      dir="rtl"
      aria-hidden
    >
      <div className="relative z-10 flex min-h-[148px] flex-col items-center justify-between gap-3 px-6 pt-4 pb-6">
        <div className="flex items-center justify-center gap-2">
          <Skeleton className="size-5 shrink-0 rounded-full" />
          <Skeleton className="h-5 w-24 rounded-md" />
        </div>
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-4 w-40 rounded-md" />
      </div>
    </div>
  );
}

export function SelectSourceStepSkeleton() {
  return (
    <div className="grid gap-3 md:grid-cols-2" dir="rtl" aria-busy>
      {Array.from({ length: CARD_COUNT }, (_, idx) => (
        <BankAccountCardSkeleton key={idx} />
      ))}
    </div>
  );
}
