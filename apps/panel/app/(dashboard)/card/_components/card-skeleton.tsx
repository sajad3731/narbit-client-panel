import React from "react";
import { Skeleton } from "@narbit/uikit";
import { CardVisualSkeleton } from "./card-visual";

/** Mirrors CardHome's frame so the page does not shift when data lands. */
export function CardHomeSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-[1040px] px-4 pt-4 pb-28 lg:mt-8 lg:pb-8"
      aria-busy
    >
      <Skeleton className="mb-6 h-7 w-32" />
      <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
        <div className="flex flex-col gap-4">
          <CardVisualSkeleton className="mx-auto max-w-[400px]" />
          <div className="grid grid-cols-4 gap-2">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-[72px] rounded-xl" />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
