"use client";

/**
 * Dashboard Layout (client)
 * Wraps dashboard routes with AuthGuard so only authenticated users can access.
 */

import React from "react";
import { usePathname } from "next/navigation";
import { Spinner } from "@narbit/uikit";
import { AuthGuard } from "@/components/auth";
import { BottomNav } from "@/components/bottom-nav";
import { BottomNavSkeleton } from "@/components/bottom-nav-skeleton";
import { WalletLoadingShell } from "./wallet/_components/wallet-loading-shell";
import { PageTopAnchor } from "@/components/announcements/page-top-anchor";

interface DashboardLayoutClientProps {
  children: React.ReactNode;
  /** Mirrored session cookies present — prefer route shell over spinner during auth init. */
  initialAuthenticated?: boolean;
}

function isWalletPath(pathname: string | null): boolean {
  if (!pathname) return false;
  // /wallet, …
  return /(?:^|\/)wallet(?:\/|$)/.test(pathname);
}

/** Primary BottomNav routes — show bottom-nav skeleton during auth init. */
function isBottomNavPath(pathname: string | null): boolean {
  if (!pathname) return false;
  return (
    pathname === "/" ||
    pathname.startsWith("/markets") ||
    pathname.startsWith("/trade") ||
    pathname.startsWith("/wallet")
  );
}

function DashboardAuthFallback({ showBottomNav }: { showBottomNav: boolean }) {
  return (
    <>
      <main className="flex h-dvh items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Spinner className="h-8 w-8 text-primary" />
          <p className="text-sm text-muted-foreground">در حال بارگذاری...</p>
        </div>
      </main>
      {showBottomNav ? <BottomNavSkeleton /> : null}
    </>
  );
}

export function DashboardLayoutClient({
  children,
  initialAuthenticated = false,
}: DashboardLayoutClientProps) {
  const pathname = usePathname();
  const showBottomNavSkeleton = isBottomNavPath(pathname);
  // Wallet shell during auth init — always assets skeleton (never Empty).
  // AuthGuard blocks children until the store initializes; painting Empty here
  // flashed "کیف پول شما خالی است" over funded wallets (RSC already has data).
  // Other dashboard routes use a light spinner — do not mount live children
  // early (they fire APIs before the access token is wired).
  const fallback = isWalletPath(pathname) ? (
    <>
      <main>
        <WalletLoadingShell assetsContent="skeleton" />
      </main>
      <BottomNavSkeleton />
    </>
  ) : (
    <DashboardAuthFallback showBottomNav={showBottomNavSkeleton} />
  );

  return (
    <AuthGuard initialAuthenticated={initialAuthenticated} fallback={fallback}>
      <main>
        <PageTopAnchor className="mx-auto w-full max-w-[1040px] px-4 pt-4 sm:px-5" />
        {children}
      </main>
      <BottomNav />
    </AuthGuard>
  );
}
