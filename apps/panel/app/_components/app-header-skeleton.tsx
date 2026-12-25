"use client";

import { Skeleton } from "@narbit/uikit";
import { ThemedImage } from "./themed-image";

/**
 * Fixed header chrome while auth store initializes.
 * Logo stays for brand; nav links + action buttons are bones so we never
 * flash guest CTAs (ورود/ثبت‌نام) or auth actions (کیف پول/واریز) before
 * we know whether the user is authenticated.
 */
export function AppHeaderSkeleton() {
  return (
    <>
      <header
        className="app-chrome fixed right-0 left-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-sm max-lg:border-b-0 max-lg:bg-background/95 max-lg:pt-[env(safe-area-inset-top)] max-lg:backdrop-blur-xl max-lg:backdrop-saturate-150 max-lg:supports-[backdrop-filter]:bg-background/60"
        role="status"
        aria-live="polite"
        aria-busy="true"
        aria-label="در حال بارگذاری منو"
      >
        <div className="container mx-auto px-4 max-lg:max-w-none">
          <div className="flex h-16 items-center justify-between gap-4 max-lg:h-[72px] lg:h-20 lg:gap-8">
            {/* Logo — same footprint as live headers */}
            <div className="flex shrink-0 items-center">
              <ThemedImage
                src="/assets/images/logo.webp"
                alt="Narbit"
                width={24}
                height={24}
                priority
              />
            </div>

            {/* Desktop nav link bones */}
            <nav className="hidden flex-1 lg:flex" aria-hidden="true">
              <ul className="m-0 flex list-none items-center gap-6 p-0">
                {Array.from({ length: 4 }).map((_, i) => (
                  <li key={i}>
                    <Skeleton
                      announce={false}
                      className="h-4 w-14 rounded-md"
                    />
                  </li>
                ))}
              </ul>
            </nav>

            {/* Desktop action bones — wallet / deposit / bell / menu */}
            <div
              className="hidden items-center gap-2 lg:flex"
              aria-hidden="true"
            >
              <Skeleton announce={false} className="h-9 w-24 rounded-lg" />
              <Skeleton announce={false} className="h-9 w-20 rounded-lg" />
              <Skeleton announce={false} className="size-9 rounded-lg" />
              <Skeleton announce={false} className="size-9 rounded-lg" />
            </div>

            {/* Mobile action bones */}
            <div
              className="flex items-center gap-2 lg:hidden"
              aria-hidden="true"
            >
              <Skeleton announce={false} className="size-10 rounded-full" />
              <Skeleton announce={false} className="size-10 rounded-full" />
            </div>
          </div>
        </div>
      </header>
      {/* Match AppHeaderAuthorized spacer to avoid CLS when auth resolves */}
      <div
        className="h-[calc(72px+env(safe-area-inset-top))] lg:h-20"
        aria-hidden
      />
    </>
  );
}
