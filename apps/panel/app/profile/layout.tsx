"use client";

/**
 * Profile Layout
 * - Responsive 2-column shell:
 *     desktop (lg+): sidebar on the right (RTL) + content
 *     mobile: single column with a sticky horizontal tab bar + back button
 * - Sidebar renders UserSummaryCard + VerificationBadge + NavList
 * - getUser query is hoisted via useProfileUser; React Query dedupes for children.
 */

import React from "react";
import { ChevronRight } from "lucide-react";
import { Button, cn } from "@narbit/uikit";
import { AuthGuard } from "@/components/auth";
import { FeatureGuard } from "@/components/features";
import { useBackStack } from "@/lib/back-stack";
import { usePathname } from "next/navigation";
import { PageTopAnchor } from "@/components/announcements/page-top-anchor";
import { ALERT_ANCHOR } from "@/lib/announcements/anchor-keys";

interface ProfileLayoutProps {
  children: React.ReactNode;
}

export default function ProfileLayout({ children }: ProfileLayoutProps) {
  const { goBack } = useBackStack();
  const pathname = usePathname();

  return (
    <AuthGuard>
      <FeatureGuard feature="PROFILE">
        <div className="mx-auto px-4 pt-4 pb-8 md:pt-4 lg:max-w-fit" dir="rtl">
          <Button
            variant="ghost"
            size="sm"
            className="mb-2 gap-1"
            onClick={() => void goBack()}
            data-attr="profile-layout-back-btn-go-back"
            id="profile-layout-back-btn-go-back"
          >
            <ChevronRight className="h-4 w-4 stroke-1" />
            بازگشت
          </Button>

          <PageTopAnchor className="mb-4" />
          <main
            data-alert-anchor={ALERT_ANCHOR.PROFILE_CONTENT}
            className={cn(
              "w-full rounded-3xl bg-background lg:flex lg:p-6",
              (pathname === "/profile/gift" ||
                pathname === "/profile/referrals") &&
                "bg-transparent lg:p-0"
            )}
          >
            {children}
          </main>
        </div>
      </FeatureGuard>
    </AuthGuard>
  );
}
