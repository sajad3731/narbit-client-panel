"use client";

/**
 * Auth Guard Component
 * Protects routes that require authentication
 *
 * Features:
 * - Shows loading state while checking auth
 * - Redirects to login (with current locale) if not authenticated
 * - Renders children if authenticated
 */

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/auth";
import { readRedirectParam } from "@/lib/auth/redirect-param";
import { Spinner } from "@narbit/uikit";

interface AuthGuardProps {
  children: React.ReactNode;
  /** Path to redirect to when not authenticated (without locale). If not set, uses current locale + /signin */
  loginPath?: string;
  /**
   * Layout-stable placeholder while auth initializes.
   * Prefer a route shell over the default full-screen spinner to reduce LCP delay.
   */
  fallback?: React.ReactNode;
  /**
   * When true (session cookies present on the server), prefer `fallback` over the
   * default spinner during init. Never mount live `children` until auth is ready —
   * dashboard islands enable queries via `getStoredUserUuid()` before
   * `setAccessTokenGetter` runs and get 401 → logout.
   */
  initialAuthenticated?: boolean;
}

function AuthLoadingSpinner() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <Spinner className="h-8 w-8 text-primary" />
        <p className="text-sm text-muted-foreground">در حال بارگذاری...</p>
      </div>
    </div>
  );
}

export function AuthGuard({ children, loginPath, fallback }: AuthGuardProps) {
  const router = useRouter();
  const { isAuthenticated, isLoading, isInitialized } = useAuthStore();

  const signinPath = loginPath ?? `/signin`;

  useEffect(() => {
    // Wait for initialization
    if (!isInitialized) return;

    // Redirect to login if not authenticated
    if (!isAuthenticated && !isLoading) {
      router.replace(signinPath);
    }
  }, [isAuthenticated, isLoading, isInitialized, router, signinPath]);

  // Hold live children until auth (and the access-token getter) are ready.
  // Mounting API islands early causes unauthenticated fetches → 401 → logout.
  if (!isInitialized || isLoading) {
    return <>{fallback ?? <AuthLoadingSpinner />}</>;
  }

  // Don't render anything if not authenticated (redirect will happen)
  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}

/**
 * Guest Guard Component
 * Protects auth routes from authenticated users
 * Redirects to dashboard if already authenticated
 */
interface GuestGuardProps {
  children: React.ReactNode;
  /** Path to redirect to when authenticated */
  dashboardPath?: string;
}

export function GuestGuard({ children }: GuestGuardProps) {
  const router = useRouter();
  const { isAuthenticated, isLoading, isInitialized } = useAuthStore();

  useEffect(() => {
    // Wait for initialization
    if (!isInitialized) return;

    // Redirect once authenticated. Two things can override the dashboard:
    // a `?redirect=` deep link from the landing site (this visitor is already
    // signed in, so send them straight to what the CTA pointed at), or a
    // `postAuthRedirect` a flow staged for itself (sign-up wants the
    // verification onboarding). Clear the staged one either way so it can't
    // leak into a later visit.
    if (isAuthenticated && !isLoading) {
      const { postAuthRedirect, setPostAuthRedirect } = useAuthStore.getState();
      if (postAuthRedirect) setPostAuthRedirect(null);
      router.replace(readRedirectParam() ?? postAuthRedirect ?? "/");
    }
  }, [isAuthenticated, isLoading, isInitialized, router]);

  // Show loading while checking auth
  if (!isInitialized || isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Spinner className="h-8 w-8 text-primary" />
          <p className="text-sm text-muted-foreground">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  // Don't render anything if authenticated (redirect will happen)
  if (isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
