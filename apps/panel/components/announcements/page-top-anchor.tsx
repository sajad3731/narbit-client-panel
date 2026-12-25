import { cn } from "@narbit/uikit";
import { ALERT_ANCHOR } from "@/lib/announcements/anchor-keys";

/**
 * The `page-top` alert slot every layout renders above its content. It is the
 * fallback for alerts whose own anchor is missing, so each layout must keep
 * one. Empty (no alerts) it takes no space.
 */
export function PageTopAnchor({ className }: { className?: string }) {
  return (
    <div
      data-alert-anchor={ALERT_ANCHOR.PAGE_TOP}
      className={cn("flex flex-col gap-3 empty:hidden", className)}
    />
  );
}
