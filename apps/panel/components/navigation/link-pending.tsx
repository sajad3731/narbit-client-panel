"use client";

import { useLinkStatus } from "next/link";
import { cn } from "@narbit/uikit";

/**
 * Real per-link navigation feedback.
 *
 * Must be rendered as a descendant of the `<Link>` it reports on — that is how
 * `useLinkStatus` scopes itself. It reflects actual router state, unlike the
 * `setInterval` bar this replaced, which animated to 90% and completed on a
 * fixed 420ms timer whether or not the route had loaded.
 *
 * Under Partial Prefetching a prefetched destination usually resolves before
 * the indicator would ever be seen, which is the point: it only appears when
 * the navigation is genuinely waiting.
 */
export function LinkPendingDot({ className }: { className?: string }) {
  const { pending } = useLinkStatus();

  if (!pending) return null;

  return (
    <span
      role="status"
      aria-label="در حال بارگذاری"
      className={cn(
        "absolute -top-0.5 left-1/2 size-1.5 -translate-x-1/2 rounded-full",
        "animate-pulse bg-orange-500",
        className
      )}
    />
  );
}

/**
 * Inline spinner variant for links rendered as buttons or list rows.
 */
export function LinkPendingSpinner({ className }: { className?: string }) {
  const { pending } = useLinkStatus();

  if (!pending) return null;

  return (
    <span
      role="status"
      aria-label="در حال بارگذاری"
      className={cn(
        "size-3 shrink-0 rounded-full border-2 border-orange-500/30",
        "animate-spin border-t-orange-500",
        className
      )}
    />
  );
}
