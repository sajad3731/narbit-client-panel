import { Skeleton } from "@narbit/uikit";

/**
 * Route loading UI for /markets.
 *
 * Reproduces the page frame — title, card strip, coin rows — so the tab
 * switch paints structure instead of an empty screen while prices load.
 */
export default function MarketsLoading() {
  return (
    <div
      className="min-h-dvh w-full overflow-x-hidden! py-4 md:pt-8 md:pb-20"
      dir="rtl"
      aria-busy
    >
      <div className="container mx-auto max-w-[880px] px-4 lg:px-0">
        <Skeleton className="mb-6 h-7 w-64 rounded-md" />

        <div className="mb-6 flex gap-3 overflow-hidden">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-56 shrink-0 rounded-2xl" />
          ))}
        </div>

        <div className="flex flex-col">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="flex w-full items-center justify-between border-b border-border py-[18px] last:border-none"
              aria-hidden
            >
              <div className="flex flex-1 items-center gap-x-2">
                <Skeleton className="size-6 shrink-0 rounded-full" />
                <Skeleton className="h-4 w-24 rounded-md" />
              </div>
              <Skeleton className="h-4 w-20 rounded-md" />
              <Skeleton className="h-4 w-14 rounded-md" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
