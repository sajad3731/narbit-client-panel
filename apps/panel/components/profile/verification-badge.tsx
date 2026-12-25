"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, ChevronLeft } from "lucide-react";
import { Button, cn } from "@narbit/uikit";
import { BlurCircle } from "./blur-circle";

interface VerificationBadgeProps {
  levelLabelFa: string;
  levelLabelEn: string;
  upgradeHref: string;
  /** CTA text; from `useProfileUser().kycCta`. Hidden when absent. */
  upgradeLabel?: string;
  className?: string;
  canUpgrade?: boolean;
}

/**
 * Compact verification level summary with an upgrade CTA.
 */
export const VerificationBadge = React.memo(function VerificationBadge({
  levelLabelFa,
  levelLabelEn,
  upgradeHref,
  upgradeLabel,
  canUpgrade = true,
  className,
}: VerificationBadgeProps) {
  return (
    <div
      className={cn(
        "relative h-[76px] w-full overflow-hidden rounded-2xl border border-border bg-card",
        className
      )}
    >
      <BlurCircle className="absolute" style={{ top: -130, right: -4 }} />
      <BlurCircle className="absolute" style={{ bottom: -154, right: -92 }} />

      <div className="absolute inset-0 flex items-center justify-between gap-2 px-4">
        <ShieldCheck className="order-1 h-6 w-6 shrink-0 text-[#FF9933]" />
        <div className="order-2 flex min-w-0 flex-1 flex-col items-center">
          <span className="truncate text-sm font-medium text-foreground">
            {levelLabelFa}
          </span>
          <span className="truncate text-xs text-muted-foreground">
            verification level {levelLabelEn}
          </span>
        </div>
        {canUpgrade && upgradeLabel && (
          <Button
            variant="ghost"
            size="sm"
            className="order-3 shrink-0 gap-1"
            asChild
          >
            <Link
              href={upgradeHref}
              data-attr="profile-verification-badge-link-upgrade-kyc-level"
              id="profile-verification-badge-link-upgrade-kyc-level"
            >
              <ChevronLeft className="h-4 w-4 stroke-1" />
              {upgradeLabel}
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
});
