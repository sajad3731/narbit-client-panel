"use client";

/**
 * Gate a verification step behind profile/KYC load, then either:
 *  - redirect (show spinner until navigation), or
 *  - stay and render the step.
 *
 * Prevents the flash of step UI before a skip redirect fires.
 *
 * Soft `router.replace` can be cancelled by VerificationLeaveGuard's history
 * sentinel (same stuck-spinner issue documented for onboarding in
 * use-leave-confirmation). Skip redirects therefore use a hard location replace.
 */

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import type { UserKYCInfoDTO } from "@narbit/data";
import { Spinner } from "@narbit/uikit";
import { useProfileUser } from "@/components/profile";

function isSamePath(pathname: string | null, target: string): boolean {
  if (!pathname) return false;
  return pathname === target || pathname.endsWith(target);
}

export function useVerificationStepGate(
  resolveRedirect: (kycInfo: UserKYCInfoDTO | null | undefined) => string | null
) {
  const pathname = usePathname();
  const { apiUser, kycInfo, isLoading, isError } = useProfileUser();

  const ready = (!isLoading && Boolean(apiUser)) || isError;
  const redirectTo = ready && !isError ? resolveRedirect(kycInfo) : null;
  const shouldRedirect = Boolean(
    redirectTo && !isSamePath(pathname, redirectTo)
  );

  useEffect(() => {
    if (!shouldRedirect || !redirectTo) return;
    window.location.replace(redirectTo);
  }, [shouldRedirect, redirectTo]);

  return {
    ready,
    redirecting: shouldRedirect,
    /** Hide step UI while loading KYC or about to leave. */
    showLoading: !ready || shouldRedirect,
    kycInfo,
  };
}

export function VerificationStepLoading() {
  return (
    <div className="flex min-h-[40vh] flex-1 items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Spinner className="h-8 w-8 text-primary" />
        <p className="text-sm text-muted-foreground">در حال بارگذاری...</p>
      </div>
    </div>
  );
}
