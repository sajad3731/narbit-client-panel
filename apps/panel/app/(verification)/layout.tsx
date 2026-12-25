"use client";

/**
 * Verification Layout
 * Protected by AuthGuard (requires authenticated user).
 * No header, no footer. Centered container with content width 419px and radius 24px.
 * Leave-confirm traps browser Back + "لغو فرایند" (see VerificationLeaveGuard).
 */

import React from "react";
import { AuthGuard } from "@/components/auth";
import { FeatureGuard } from "@/components/features";
import { VerificationLeaveGuard } from "@/components/verification/verification-leave-guard";
import { usePathname } from "next/navigation";
import { cn } from "@narbit/uikit";
import { PageTopAnchor } from "@/components/announcements/page-top-anchor";

interface VerificationLayoutProps {
  children: React.ReactNode;
}

export default function VerificationLayout({
  children,
}: VerificationLayoutProps) {
  const pathname = usePathname();

  return (
    <AuthGuard>
      <FeatureGuard feature="VERIFICATION">
        <VerificationLeaveGuard>
          <div
            className={cn(
              "flex h-dvh items-center justify-center bg-primary-foreground md:p-4 lg:h-auto lg:min-h-[calc(100dvh-80px)]",
              pathname === "/verification" && "block!"
            )}
          >
            <div
              className={cn(
                "relative flex h-full w-full flex-col overflow-hidden bg-background p-4 shadow-lg md:h-fit md:max-w-[450px] md:rounded-3xl md:p-6",
                pathname === "/verification" &&
                  "mx-auto overflow-y-auto bg-background! shadow-none! md:max-w-full! lg:max-w-[1088px]! lg:bg-transparent!"
              )}
            >
              <PageTopAnchor className="mb-4" />
              {children}
            </div>
          </div>
        </VerificationLeaveGuard>
      </FeatureGuard>
    </AuthGuard>
  );
}
