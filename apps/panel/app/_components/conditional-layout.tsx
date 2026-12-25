"use client";

import { usePathname } from "next/navigation";
import { useAuthStore } from "@/lib/auth";
import { AppHeader } from "./app-header";
import { AppHeaderAuthorized } from "./app-header-authorized";
import { AppHeaderSkeleton } from "./app-header-skeleton";

interface ConditionalLayoutProps {
  children: React.ReactNode;
}

/**
 * Route segments whose pages render their own in-page header on mobile
 * (back button, title, etc.). The global mobile app bar is hidden for these
 * to avoid stacking two headers.
 *
 * To extend for a new flow, just append its top-level segment (e.g. '/transfer').
 */
const MOBILE_HEADERLESS_SEGMENTS = [
  "/profile",
  "/deposit",
  "/withdraw",
  "/history",
  "/trade/",
  "/campaigns",
  // Card sub-flows (issue/charge/transactions) bring their own back header;
  // the /card home keeps the global header.
  "/card/",
  // Every gift card page, the store home included, brings its own back
  // header.
  "/gift-cards",
] as const;

/** Auth routes use the unauthorized header (signin, signup, forgot-password). */
function isAuthRoute(pathname: string) {
  return (
    pathname.includes("/signin") ||
    pathname.includes("/signup") ||
    pathname.includes("/forgot-password") ||
    pathname.includes("/password-change/result")
  );
}

function isMobileHeaderlessRoute(pathname: string) {
  return MOBILE_HEADERLESS_SEGMENTS.some((segment) =>
    pathname.includes(segment)
  );
}

/**
 * Renders header chrome for all non-verification pages.
 * - Until auth is ready: AppHeaderSkeleton (links/buttons as bones).
 * - Auth routes: unauthorized AppHeader.
 * - Authenticated non-auth routes: authorized AppHeaderAuthorized.
 * - Flow routes with their own in-page header on mobile: no global header on mobile.
 *
 * The mobile cut-off is CSS (`sm`, 640px), not `window.innerWidth` measured in
 * an effect. The old version always rendered the desktop branch first and
 * swapped after mount, so mobile users watched the header appear and vanish on
 * every one of these routes. It also read `window` during render setup, which
 * has no stable answer while the shell is being prerendered.
 */
export function ConditionalLayout({ children }: ConditionalLayoutProps) {
  const pathname = usePathname() ?? "";
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const isLoading = useAuthStore((s) => s.isLoading);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const isVerificationRoute = pathname.includes("/verification/");

  const authReady = isInitialized && !isLoading;
  const useAuthorizedHeader =
    authReady && isAuthenticated && !isAuthRoute(pathname);

  if (isVerificationRoute) {
    return <>{children}</>;
  }

  const header = authReady ? (
    useAuthorizedHeader ? (
      <AppHeaderAuthorized />
    ) : (
      <AppHeader />
    )
  ) : (
    <AppHeaderSkeleton />
  );

  // Headers are `position: fixed`, so this wrapper only controls visibility.
  return (
    <>
      {isMobileHeaderlessRoute(pathname) ? (
        <div className="hidden sm:block">{header}</div>
      ) : (
        header
      )}
      {children}
    </>
  );
}
