import { BannerSkeleton, Card, CardContent, Skeleton, cn } from "@narbit/uikit";
import { WalletShortcutSkeleton } from "@/components/skeletons/shortcut-skeletons";
import { WalletAssetsEmptyPanel } from "./wallet-assets-empty";

/**
 * Container-aware wallet loading shells.
 *
 * Rule: render the live component's visual shell (bg, radius, padding, min-h)
 * first; only interior content uses pulsing Skeleton bones.
 *
 * CLS reservations:
 * - Overview card: min-h-[200px]
 * - History chart: min-h-[220px] (lg)
 * - Assets panel: min-h-[320px]
 * - Shortcuts row: min-h-[96px]
 * - Banner: min-h-[128px] / sm:min-h-[148px]
 */

export function WalletOverviewSkeleton({
  className,
  showAllocation = true,
}: {
  className?: string;
  showAllocation?: boolean;
}) {
  return (
    <Card
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="در حال بارگذاری کیف پول"
      className={cn(
        "col-span-3 flex min-h-[200px] rounded-2xl border-0 bg-background shadow-none",
        className
      )}
    >
      <CardContent className="my-auto w-full p-4 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-stretch sm:gap-6">
          <div className="flex flex-1 flex-col gap-3">
            <Skeleton announce={false} className="h-4 w-24" />
            <Skeleton announce={false} className="h-10 w-48 rounded-lg" />
            <Skeleton announce={false} className="h-4 w-36" />
            <div className="mt-auto hidden gap-2 pt-2 md:flex">
              <Skeleton announce={false} className="h-8 w-20 rounded-md" />
              <Skeleton announce={false} className="h-8 w-20 rounded-md" />
              <Skeleton announce={false} className="h-8 w-20 rounded-md" />
            </div>
          </div>
          {showAllocation ? (
            <div className="hidden shrink-0 items-center justify-center sm:flex sm:w-[180px]">
              <div className="flex size-[140px] items-center justify-center rounded-full border border-border/60 bg-muted/30">
                <Skeleton
                  announce={false}
                  className="size-[100px] rounded-full"
                />
              </div>
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}

export function WalletHistoryChartSkeleton({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="در حال بارگذاری نمودار"
      className={cn(
        "hidden min-h-[220px] flex-col rounded-2xl bg-background lg:flex",
        className
      )}
    >
      <div className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <Skeleton announce={false} className="h-3 w-28" />
          <div className="flex gap-1">
            <Skeleton announce={false} className="h-8 w-14 rounded-md" />
            <Skeleton announce={false} className="h-8 w-14 rounded-md" />
            <Skeleton announce={false} className="h-8 w-14 rounded-md" />
            <Skeleton announce={false} className="h-8 w-14 rounded-md" />
          </div>
        </div>
        <div className="relative min-h-[140px] flex-1 overflow-hidden rounded-xl border border-border/40 bg-muted/20 p-3">
          <Skeleton
            announce={false}
            className="absolute inset-x-3 top-8 bottom-3 rounded-lg"
          />
        </div>
      </div>
    </div>
  );
}

export function AssetsTableSkeleton({
  rows = 5,
  className,
  /** When false, render only interior rows (parent already provides shell). */
  withShell = true,
  /** When false, omit title/search toolbar (parent already renders them). */
  showToolbar = true,
}: {
  rows?: number;
  className?: string;
  withShell?: boolean;
  showToolbar?: boolean;
}) {
  const rowsBlock = (
    <div className="space-y-1 rounded-xl border border-border/50 bg-card/40 p-2 sm:p-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex min-h-[52px] items-center gap-3 rounded-lg px-2 py-2"
        >
          <Skeleton announce={false} className="size-6 rounded-full" />
          <div className="flex-1 space-y-1">
            <Skeleton announce={false} className="h-4 w-24" />
            <Skeleton announce={false} className="h-3 w-16" />
          </div>
          <Skeleton announce={false} className="hidden h-4 w-20 sm:block" />
          <Skeleton announce={false} className="h-4 w-24" />
          <Skeleton announce={false} className="hidden h-4 w-16 md:block" />
        </div>
      ))}
    </div>
  );

  const body = (
    <>
      {showToolbar ? (
        <div className="flex items-center justify-between gap-2">
          <Skeleton announce={false} className="h-6 w-24" />
          <div className="flex items-center gap-2">
            <Skeleton
              announce={false}
              className="h-10 w-40 rounded-xl sm:w-52"
            />
            <Skeleton announce={false} className="size-10 rounded-xl" />
          </div>
        </div>
      ) : null}
      {rowsBlock}
    </>
  );

  if (!withShell) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        aria-label="در حال بارگذاری دارایی‌ها"
        className={cn("min-h-80 space-y-4", className)}
      >
        {body}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="در حال بارگذاری دارایی‌ها"
      className={cn("min-h-80 rounded-2xl bg-background", className)}
    >
      <div className="space-y-4 p-0 sm:p-6 md:p-4">{body}</div>
    </div>
  );
}

/**
 * Full /wallet route placeholder — shells only, bones inside.
 * Use `assetsContent="empty"` when accounts are known empty so LCP copy paints
 * before the client island settles; otherwise keep the assets skeleton.
 */
export function WalletLoadingShell({
  assetsContent = "skeleton",
}: {
  assetsContent?: "skeleton" | "empty";
}) {
  return (
    <div className="mx-auto mt-8 w-full max-w-[1040px] px-4 lg:pb-4">
      <div className="mb-4 grid grid-cols-1 gap-4 sm:mb-5 lg:grid-cols-5">
        <WalletOverviewSkeleton />
        <div className="col-span-2">
          <WalletHistoryChartSkeleton className="h-full" />
        </div>
      </div>

      <div className="mb-6 grid min-h-24 grid-cols-4 gap-3 lg:hidden">
        {Array.from({ length: 4 }).map((_, i) => (
          <WalletShortcutSkeleton key={i} />
        ))}
      </div>

      <div className="mb-4 sm:mb-5">
        <BannerSkeleton slides={1} />
      </div>

      {assetsContent === "empty" ? (
        <WalletAssetsEmptyPanel />
      ) : (
        <AssetsTableSkeleton />
      )}
    </div>
  );
}

/** @deprecated Prefer `WalletLoadingShell` — kept for existing imports. */
export function WalletPageSkeleton() {
  return <WalletLoadingShell />;
}
