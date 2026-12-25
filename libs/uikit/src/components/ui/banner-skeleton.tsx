import * as React from "react";
import { cn } from "../../lib/utils";
import { BannerContainer } from "./banner-container";

export type BannerSkeletonProps = React.ComponentProps<"div"> & {
  /** Number of peek cards for desktop carousels (1–3). */
  slides?: number;
};

/**
 * Responsive aspect-locked banner placeholders using the same `BannerContainer` shell
 * as live slides, ensuring no layout shift. Extra slides are CSS-hidden on smaller
 * viewports (no hooks) so this can render from RSC loading shells.
 */
function BannerSkeleton({
  className,
  slides = 1,
  ...props
}: BannerSkeletonProps) {
  const visibleCount = Math.max(1, Math.min(slides, 3));

  const gridColumns =
    visibleCount === 1
      ? "grid-cols-1"
      : visibleCount === 2
        ? "grid-cols-1 sm:grid-cols-2"
        : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr]";

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="در حال بارگذاری بنر"
      className={cn("w-full", className)}
      {...props}
    >
      <div className={cn("gap-3 grid", gridColumns)}>
        {Array.from({ length: visibleCount }).map((_, i) => (
          <BannerContainer
            key={i}
            isLoading
            alt=""
            className={cn(
              // Mobile: only first card; sm+: show 2nd; lg+: show 3rd for 3-slide layouts
              i === 1 && "sm:block hidden",
              i === 2 && "lg:block hidden"
            )}
            data-testid={`banner-skeleton-item-${i}`}
          />
        ))}
      </div>
    </div>
  );
}

export { BannerSkeleton };
