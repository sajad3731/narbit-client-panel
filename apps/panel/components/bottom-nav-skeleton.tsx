"use client";

import { Skeleton, cn } from "@narbit/uikit";

/**
 * Mobile bottom-nav bones while auth initializes on primary dashboard routes.
 * Hidden on `lg` to match live BottomNav.
 */
export function BottomNavSkeleton({ className }: { className?: string }) {
  return (
    <>
      <div
        className="h-[calc(5.75rem+env(safe-area-inset-bottom))] lg:hidden"
        aria-hidden
      />
      <nav
        dir="rtl"
        role="status"
        aria-live="polite"
        aria-busy="true"
        aria-label="در حال بارگذاری ناوبری"
        className={cn(
          "fixed inset-x-4 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-50 mx-auto max-w-[calc(100vw-48px)] rounded-[20px] border border-border/60 bg-card/95 px-1 py-2 backdrop-blur-xl backdrop-saturate-150 supports-[backdrop-filter]:bg-card/60 lg:hidden",
          className
        )}
      >
        <ul className="grid grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <li key={i} className="flex items-center justify-center">
              <div className="flex h-12 items-center justify-center">
                <Skeleton announce={false} className="size-6 rounded-md" />
              </div>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
