import * as React from "react";
import { cn } from "../lib/utils";

export type SkeletonProps = React.ComponentProps<"div"> & {
  /**
   * When true (default), exposes an accessible busy status.
   * Set `false` on nested bones inside a parent that already announces loading.
   */
  announce?: boolean;
};

/**
 * Atomic loading placeholder.
 *
 * Size / radius via Tailwind classes (`h-4 w-24 rounded-full`).
 * Theme-aware fill: `bg-muted` (maps to light/dark tokens).
 */
function Skeleton({ className, announce = true, ...props }: SkeletonProps) {
  return (
    <div
      data-slot="skeleton"
      role={announce ? "status" : undefined}
      aria-live={announce ? "polite" : undefined}
      aria-busy={announce ? true : undefined}
      aria-hidden={announce ? undefined : true}
      className={cn("animate-pulse rounded-md bg-muted", className)}
      {...props}
    />
  );
}

export { Skeleton };
