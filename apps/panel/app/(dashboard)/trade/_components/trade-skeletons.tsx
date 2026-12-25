"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Button, Skeleton, cn } from "@narbit/uikit";
import { ChartLoadingState } from "./chart-states";
import { DEFAULT_TIME, timeList } from "./chart-timeframes";
import { TradePageShell } from "./trade-page-shell";
import {
  isUsdtIrtPair,
  shouldShowUsdtIrtHaltNotice,
  useUsdtIrtTradingHalted,
} from "./usdt-irt-notice";

/**
 * Container-aware /trade skeletons.
 *
 * Each one copies the live markup box for box (same paddings, gaps, fixed
 * heights and static labels) and swaps only the data-driven values for bones,
 * so the swap to the real page moves nothing.
 */

const PERCENT_MARKS = [100, 75, 50, 25, 0] as const;

/** Pay/receive panel shell; `withSlider` adds the pay panel's percent slider. */
function AmountPanelSkeleton({
  label,
  withSlider = false,
}: {
  label: string;
  withSlider?: boolean;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-primary-foreground p-4 md:p-5 lg:p-6">
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-muted-foreground">{label}</span>
        <Skeleton announce={false} className="h-3 w-28" />
      </div>
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-24 items-center gap-1.5 rounded-full bg-muted px-2.5">
          <Skeleton announce={false} className="size-5 rounded-full" />
          <Skeleton announce={false} className="h-3 flex-1" />
        </div>
        <div className="flex h-10 flex-1 items-center">
          <Skeleton announce={false} className="h-3 w-32" />
        </div>
      </div>
      {withSlider && (
        <div className="flex flex-col gap-2">
          <div className="flex h-5 items-center">
            <div className="h-1 w-full rounded-full bg-secondary" />
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-[#525252]">
            {PERCENT_MARKS.map((p) => (
              <span key={p}>{p}٪</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/** Mirrors SimpleTradeCard: header, side tabs, both panels, rate row, CTA. */
export function TradeFormSkeleton({ className }: { className?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="در حال بارگذاری معامله"
      className={cn("flex w-full flex-col gap-4", className)}
      dir="rtl"
    >
      <div className="flex w-full items-center justify-between">
        <h1 className="text-lg font-bold tracking-tight text-foreground">
          معامله آنی
        </h1>
        <div className="p-1">
          <Skeleton announce={false} className="size-5 rounded" />
        </div>
      </div>

      <div className="flex w-full flex-col gap-4">
        <div className="flex h-10 w-full items-center gap-1 rounded-lg bg-secondary p-1">
          <div className="flex h-full flex-1 items-center justify-center rounded-md bg-background/60 text-sm font-medium text-muted-foreground">
            خرید
          </div>
          <div className="flex h-full flex-1 items-center justify-center rounded-md text-sm font-medium text-muted-foreground">
            فروش
          </div>
        </div>

        <AmountPanelSkeleton label="پرداخت" withSlider />
        <AmountPanelSkeleton label="دریافت" />

        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Skeleton announce={false} className="size-3 rounded-full" />
            <span>قیمت تقریبی</span>
          </div>
          <Skeleton announce={false} className="h-3 w-32" />
        </div>

        <div className="flex flex-row gap-2">
          <Skeleton
            announce={false}
            className="h-10 w-full rounded-xl lg:h-14"
          />
          <Skeleton
            announce={false}
            className="size-10 shrink-0 rounded-lg lg:hidden"
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Mirrors PriceSection (desktop): header (title, change, live price + the
 * always-reserved USDT line), chart box with the chart loader, min/max row and
 * the timeframe buttons, which are static so they render for real.
 *
 * No mobile variant: the mobile chart sheet only opens once the pair is known,
 * so it always renders PriceSection, whose own loading states cover it.
 */
export function PriceSectionSkeleton({
  className,
  showSecondaryPrice = false,
}: {
  className?: string;
  /** Bone the USDT price line PriceSection shows for Toman pairs. */
  showSecondaryPrice?: boolean;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="در حال بارگذاری نمودار قیمت"
      className={cn(
        "flex h-full w-full flex-col items-center justify-between gap-[13.3px]",
        className
      )}
      dir="rtl"
    >
      <div className="flex w-full items-start justify-between">
        <Skeleton announce={false} className="h-7 w-28 rounded-full" />
        <div className="flex items-start gap-2">
          <div className="pt-1">
            <Skeleton announce={false} className="h-6 w-12 rounded-full" />
          </div>
          <div className="flex flex-col items-end gap-0.5">
            <Skeleton announce={false} className="h-8 w-36 rounded-full" />
            {showSecondaryPrice ? (
              <Skeleton announce={false} className="h-4 w-24 rounded-full" />
            ) : (
              <div aria-hidden className="h-4" />
            )}
          </div>
        </div>
      </div>

      <div className="relative h-[416px] w-full overflow-hidden rounded-2xl border border-muted py-6">
        <ChartLoadingState />
      </div>

      <div className="flex items-center justify-center gap-4">
        <div className="flex items-center gap-1">
          <span className="text-xs text-muted-foreground">بیشترین قیمت</span>
          <Skeleton announce={false} className="h-5 w-14 rounded-full" />
        </div>
        <div className="h-3.5 w-px bg-border" />
        <div className="flex items-center gap-1">
          <span className="text-xs text-muted-foreground">کمترین قیمت</span>
          <Skeleton announce={false} className="h-5 w-14 rounded-full" />
        </div>
      </div>

      <div inert className="flex items-center gap-2">
        {timeList.map((item) => (
          <Button
            key={item.value}
            tabIndex={-1}
            className={cn(
              "h-10 min-w-20 rounded-lg px-3 text-sm font-medium",
              item.value === DEFAULT_TIME
                ? "bg-secondary text-primary"
                : "bg-transparent text-muted-foreground"
            )}
          >
            {item.label}
          </Button>
        ))}
      </div>
    </div>
  );
}

/** Mirrors TradePageContent through the same shell. */
function TradePageSkeletonView({ showNotice }: { showNotice: boolean }) {
  return (
    <TradePageShell
      showNotice={showNotice}
      card={<TradeFormSkeleton />}
      chart={<PriceSectionSkeleton />}
    />
  );
}

/**
 * The halt notice depends on the clock and the URL pair: only USDT/IRT shows
 * it. Reading the URL keeps this below the Suspense boundary at request time,
 * so the prerender never freezes a stale clock into the skeleton.
 */
function TradePageSkeletonFromUrl() {
  const searchParams = useSearchParams();
  const halted = useUsdtIrtTradingHalted();
  const isUsdtTmn = isUsdtIrtPair(
    searchParams.get("base") ?? "",
    searchParams.get("quote") ?? ""
  );
  return (
    <TradePageSkeletonView
      showNotice={shouldShowUsdtIrtHaltNotice(halted) && isUsdtTmn}
    />
  );
}

export function TradePageSkeleton() {
  return (
    <Suspense fallback={<TradePageSkeletonView showNotice={false} />}>
      <TradePageSkeletonFromUrl />
    </Suspense>
  );
}
