import { Card, CardContent, Skeleton, cn } from "@narbit/uikit";

/**
 * Micro-skeletons for feature-gated shortcut tiles.
 *
 * Always render the live tile's surface (bg + radius + min-h); pulse only
 * the icon/label bones inside.
 */

/** Dashboard quick-action cell (`QuickActionsGrid`). */
export function QuickActionSkeleton({ className }: { className?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="در حال بارگذاری میانبر"
      className={cn(
        "flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-xl border border-border/20 bg-primary-foreground p-4 lg:bg-background",
        className
      )}
    >
      <Skeleton announce={false} className="size-6 rounded-md" />
      <Skeleton announce={false} className="h-3 w-12 rounded" />
    </div>
  );
}

/** Wallet mobile shortcut card (`WalletShortcuts`). */
export function WalletShortcutSkeleton({ className }: { className?: string }) {
  return (
    <Card
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="در حال بارگذاری میانبر"
      className={cn(
        "min-h-[96px] rounded-lg border-0 bg-primary-foreground shadow-none",
        className
      )}
    >
      <CardContent className="flex flex-col items-center justify-center gap-3 p-4">
        <Skeleton announce={false} className="size-6 rounded-md" />
        <Skeleton announce={false} className="h-3 w-10 rounded" />
      </CardContent>
    </Card>
  );
}
