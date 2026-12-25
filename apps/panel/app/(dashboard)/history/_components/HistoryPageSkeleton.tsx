import { Skeleton } from "@narbit/uikit";
import { HistoryMobileSkeleton } from "./HistoryMobile";

/**
 * Pure-CSS responsive placeholder: shown by the route's Suspense boundary and
 * while the client hasn't decided desktop vs mobile yet.
 */
export function HistoryPageSkeleton() {
  return (
    <div
      className="w-full px-4 pt-5 lg:mx-auto lg:max-w-[1072px] lg:py-8"
      aria-busy="true"
    >
      <Skeleton className="h-8 w-20 rounded-md" />
      <div className="mt-4 w-full lg:my-4 lg:min-h-[598px] lg:rounded-3xl lg:bg-background lg:p-6">
        <Skeleton className="h-7 w-40 rounded-md" />
        <div className="mt-4 flex w-full flex-col gap-4 lg:mt-6 lg:flex-row lg:justify-between">
          <Skeleton className="h-9 w-full rounded-md lg:w-64" />
          <div className="flex gap-x-2">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-9 w-24 shrink-0 rounded-md" />
            ))}
          </div>
        </div>
        <div className="mt-4 w-full lg:mt-8">
          <HistoryMobileSkeleton />
        </div>
      </div>
    </div>
  );
}
