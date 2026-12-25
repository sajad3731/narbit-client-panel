"use client";

/**
 * Verification Guard Component
 * Client-side "middleware" that gates the KYC verification flows.
 *
 * Because auth + user data live client-side (localStorage token + React Query),
 * these rules cannot run in Next.js middleware.ts — they run here instead, on top
 * of the AuthGuard that already wraps the (verification) layout.
 *
 * Design principle: every redirect this guard performs EXITS the flow (to
 * /profile/info or back to the page the user came from). The guard never bounces
 * the user between two in-flow pages — that's what previously broke the back
 * button. Routing a user *into* a specific step (e.g. a rejected document's page)
 * is done by the entry points that link into the flow ("redirect from click"),
 * not by this guard.
 *
 * Level 1 flow:
 *  - kyc_level_type must be BASIC, otherwise redirect to /profile/info.
 *
 * Level 2 flow:
 *  - kyc_level_type must be ONE, otherwise redirect to /profile/info.
 *  - If national_card AND consent_document are both PENDING (under review),
 *    the user can't work on the flow -> redirect to /profile/info.
 *  - If national_card is APPROVED, the user can't be on the national-card page
 *    -> exit the flow (back to where they came from).
 *  - If consent_document is APPROVED, the user can't be on the personal-image
 *    page -> exit the flow (back to where they came from).
 */

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { KYCLevelType, KYCAssessStatusType } from "@narbit/data";
import { Spinner } from "@narbit/uikit";
import { useProfileUser } from "@/components/profile";

const VERIFICATION = "/verification";
const NATIONAL_CARD = "/verification/level2/national-card";
const PERSONAL_IMAGE = "/verification/level2/personal-image";
const RESULT = "/verification/level2/result";

/** Default page to fall back to when exiting the flow (the dashboard). */
const DEFAULT_EXIT = "/";

/**
 * Sentinel returned by resolveRedirect meaning "leave the verification flow and
 * go back to wherever the user came from" (dashboard or profile/info), resolved
 * to a concrete URL by the component.
 */
const EXIT = "__EXIT__";

interface VerificationGuardProps {
  children: React.ReactNode;
  /** Which verification flow this guard protects */
  level: 1 | 2;
}

/** Match a route by exact path or suffix. */
function isRoute(pathname: string | null, route: string): boolean {
  if (!pathname) return false;
  return pathname === route || pathname.endsWith(route);
}

/**
 * Resolve where the user should be redirected, or `null` if they're allowed to
 * stay. A return value of `EXIT` means "leave the flow" (resolved to the entry
 * origin by the component); any other string is a concrete path.
 */
function resolveRedirect(
  level: 1 | 2,
  kycLevel: KYCLevelType,
  nationalCard: KYCAssessStatusType | null | undefined,
  consentDocument: KYCAssessStatusType | null | undefined,
  pathname: string | null
): string | null {
  if (level === 1) {
    // Level 1 is only for BASIC users.
    if (kycLevel !== KYCLevelType.BASIC) return VERIFICATION;
    return null;
  }

  // Level 2 is only for ONE users.
  if (kycLevel !== KYCLevelType.ONE) return VERIFICATION;

  // Both documents under review -> nothing to do here.
  if (
    nationalCard === KYCAssessStatusType.PENDING &&
    consentDocument === KYCAssessStatusType.PENDING
  ) {
    return RESULT;
  }

  // An approved document means its step is done: the user must not sit on it.
  // Exit the flow (back to where they came from) rather than bouncing to another
  // in-flow page, which would trap the back button.
  if (
    isRoute(pathname, NATIONAL_CARD) &&
    nationalCard === KYCAssessStatusType.APPROVED
  ) {
    return EXIT;
  }
  if (
    isRoute(pathname, PERSONAL_IMAGE) &&
    consentDocument === KYCAssessStatusType.APPROVED
  ) {
    return EXIT;
  }

  return null;
}

export function VerificationGuard({ children, level }: VerificationGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { apiUser, kycLevel, kycInfo, isLoading } = useProfileUser();

  // Only evaluate once the user data has loaded.
  const ready = !isLoading && Boolean(apiUser);

  const kyc_level1_submitted =
    sessionStorage.getItem("kyc_level1_submitted") === "1";

  const redirectTo =
    ready &&
    window.location.pathname !== "/verification/level2/result" &&
    window.location.pathname !== "/verification/level1/result" &&
    !kyc_level1_submitted
      ? resolveRedirect(
          level,
          kycLevel,
          kycInfo?.national_card_assess_type,
          kycInfo?.consent_document_assess_type,
          pathname
        )
      : null;

  useEffect(() => {
    if (!redirectTo) return;

    let target = redirectTo;
    if (redirectTo === EXIT) {
      target = DEFAULT_EXIT;
    }

    router.replace(target);
    // The leave-confirm trap can swallow the client-side replace; fall back to
    // a hard navigation if we are still on the guarded page.
    const from = window.location.pathname;
    const timer = window.setTimeout(() => {
      if (window.location.pathname === from) window.location.replace(target);
    }, 800);
    return () => window.clearTimeout(timer);
  }, [redirectTo, router]);

  // Wait for user data, or while a redirect is pending. Because every redirect
  // here exits the flow, there's no in-flow ping-pong to worry about.
  if (!ready || redirectTo) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background md:h-auto md:min-h-[calc(100dvh-356px)]">
        <div className="flex flex-col items-center gap-4">
          <Spinner className="h-8 w-8 text-primary" />
          <p className="text-sm text-muted-foreground">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
