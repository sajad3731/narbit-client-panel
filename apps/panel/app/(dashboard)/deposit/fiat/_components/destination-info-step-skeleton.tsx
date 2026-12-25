import React from "react";
import { Skeleton } from "@narbit/uikit";
import { DecorativeBankCard } from "./decorative-bank-card";

const HINT_ROW_COUNT = 3;
const COPY_ROW_COUNT = 3;

export function DestinationInfoStepSkeleton() {
  return (
    <div className="flex flex-col gap-4" dir="rtl" aria-busy>
      <DecorativeBankCard className="w-full">
        <div className="flex flex-col items-center gap-4 px-6 pt-6 pb-5 text-center">
          <Skeleton className="size-5 shrink-0 rounded-full" />
          <div className="flex w-full flex-col items-center gap-1">
            <Skeleton className="h-5 w-20 rounded-md" />
            <Skeleton className="h-4 w-28 rounded-md" />
          </div>
          <div className="flex w-full flex-col gap-2">
            {Array.from({ length: COPY_ROW_COUNT }, (_, idx) => (
              <Skeleton key={idx} className="h-8 w-full rounded-lg" />
            ))}
          </div>
        </div>
      </DecorativeBankCard>

      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-16 rounded-md" />
        <ul className="flex flex-col gap-2">
          {Array.from({ length: HINT_ROW_COUNT }, (_, idx) => (
            <li key={idx} className="flex items-center gap-2">
              <Skeleton className="size-4 shrink-0 rounded-sm" />
              <Skeleton className="h-4 flex-1 rounded-md" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
