import Image from "next/image";
import { cn } from "@narbit/uikit";
import { ChartLineIcon } from "lucide-react";

/** Animated line-chart loader; the colors live in the SVG file itself. */
export function ChartLoader({ className }: { className?: string }) {
  return (
    <Image
      src="/assets/images/chart-loader-line-48.svg"
      alt=""
      width={48}
      height={48}
      unoptimized
      aria-hidden
      className={className}
    />
  );
}

/** Loader plus caption, centered in the chart box. */
export function ChartLoadingState({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex size-full flex-col items-center justify-center gap-4",
        className
      )}
    >
      <ChartLoader />
      <p className="text-xs font-medium text-muted-foreground">
        در حال پردازش نمودار...
      </p>
    </div>
  );
}

/** Chart box content when there are no candles to plot (or they failed). */
export function ChartEmptyState({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex size-full flex-col items-center justify-center gap-2 text-muted-foreground",
        className
      )}
    >
      <ChartLineIcon className="size-10 opacity-50" aria-hidden />
      <p className="text-xs font-medium">
        داده‌ای برای نمایش نمودار وجود ندارد.
      </p>
    </div>
  );
}

/** Chart box content for pairs whose chart may not be shown (USDT/IRT). */
export function ChartUnavailableState({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex size-full flex-col items-center justify-center gap-2 text-muted-foreground opacity-50",
        className
      )}
    >
      <svg
        viewBox="0 0 40 40"
        width={40}
        height={40}
        fill="currentColor"
        aria-hidden
      >
        <path d="M31.2502 0.498342L30.4656 1.03254L29.7023 1.5488L20.7419 7.62571H20.7388L9.49473 0L0.760189 5.92274L0 6.43901V33.5646L8.74981 39.5017L9.53442 38.9675L10.2977 38.4512L19.2581 32.3743H19.2612L30.5053 40L33.5552 37.9313L39.2398 34.0773L40 33.561V6.43542L31.2502 0.498342ZM30.5053 37.9313L8.77118 23.1962V37.4438L1.52648 32.5285V8.51483L37.7103 33.0447L30.5053 37.9313ZM9.49473 2.06866L31.2288 16.8038V2.55624L38.4735 7.47154V31.4852L2.28973 6.95527L9.49473 2.06866Z" />
      </svg>
      <p className="text-xs font-medium">
        به دستور بانک مرکزی نمودار نمایش داده نمی‌شود.
      </p>
    </div>
  );
}
