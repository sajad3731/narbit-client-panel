"use client";

import React, { useCallback, useState } from "react";
import { Button, Skeleton, cn } from "@narbit/uikit";
import { Copy, Share2 } from "lucide-react";
import { toast } from "sonner";
import { SharePosterDrawer } from "./share-poster-drawer";
import ShareBoxModal from "./ShareBoxModal";
import { ReferralBanner } from "./ReferralBanner";

interface InviteRewardsCardProps {
  referCode: string;
  inviteLink: string;
  isLoading: boolean;
  className?: string;
}

export const InviteRewardsCard = React.memo(function InviteRewardsCard({
  referCode,
  inviteLink,
  isLoading,
  className,
}: InviteRewardsCardProps) {
  const [isPosterDrawerOpen, setIsPosterDrawerOpen] = useState(false);
  const [isShareBoxModalOpen, setIsShareBoxModalOpen] = useState(false);

  const closeShareBoxModal = () => {
    setIsShareBoxModalOpen(false);
  };

  const handleCopy = useCallback(
    async (value: string, successMessage: string) => {
      if (!value) {
        toast.error("در دسترس نیست.");
        return;
      }
      try {
        await navigator.clipboard.writeText(value);
        toast.success(successMessage);
      } catch {
        toast.error("کپی ناموفق بود.");
      }
    },
    []
  );

  return (
    <>
      <section dir="rtl" className={cn("rounded-3xl", className)}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch">
          <RewardsPanel />

          <div className="flex flex-col gap-4 rounded-2xl border border-muted p-4 lg:w-[286px] lg:shrink-0">
            <CodeField
              label="کد دعوت"
              value={referCode}
              isLoading={isLoading}
              onCopy={() => handleCopy(referCode, "کد دعوت کپی شد.")}
              analyticsId="profile-referrals-copy-btn-copy-referral-code"
            />
            <CodeField
              label="لینک دعوت"
              value={inviteLink}
              isLoading={isLoading}
              onCopy={() => handleCopy(inviteLink, "لینک دعوت کپی شد.")}
              analyticsId="profile-referrals-copy-btn-copy-invite-link"
            />

            <Button
              type="button"
              onClick={() => {
                setIsShareBoxModalOpen(true);
              }}
              disabled={isLoading || !inviteLink}
              className="w-full gap-2"
              data-attr="profile-referrals-share-btn-share-invite-link"
              id="profile-referrals-share-btn-share-invite-link"
            >
              <Share2 className="h-4 w-4" />
              اشتراک گذاری
            </Button>
          </div>
        </div>

        <SharePosterDrawer
          open={isPosterDrawerOpen}
          onOpenChange={setIsPosterDrawerOpen}
          referCode={referCode}
        />
      </section>
      <ShareBoxModal
        isOpen={isShareBoxModalOpen}
        onClose={closeShareBoxModal}
      />
    </>
  );
});

interface CodeFieldProps {
  label: string;
  value: string;
  isLoading: boolean;
  onCopy: () => void;
  /** PostHog analytics id — see docs/ANALYTICS_IDS.md. */
  analyticsId?: string;
}

function CodeField({
  label,
  value,
  isLoading,
  onCopy,
  analyticsId,
}: CodeFieldProps) {
  const canCopy = !isLoading && Boolean(value);

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium text-foreground">{label}</p>
      <button
        type="button"
        onClick={onCopy}
        disabled={!canCopy}
        className={cn(
          "flex w-full cursor-pointer flex-row-reverse items-center gap-2 rounded-lg bg-muted/60 p-2 text-start backdrop-blur-sm transition-opacity enabled:hover:opacity-80 disabled:cursor-not-allowed",
          !isLoading && !value && "opacity-40"
        )}
        aria-label={`کپی ${label}`}
        data-attr={analyticsId}
        id={analyticsId}
      >
        {isLoading ? (
          <Skeleton className="h-4 flex-1 rounded" />
        ) : (
          <span
            className="min-w-0 flex-1 truncate text-xs font-medium text-foreground"
            title={value}
            dir="ltr"
          >
            {value || "—"}
          </span>
        )}
        <Copy className="h-5 w-5 shrink-0 text-foreground" />
      </button>
    </div>
  );
}

function RewardsPanel() {
  return (
    <div className="relative flex-1 overflow-hidden rounded-2xl border-muted lg:border lg:p-1">
      <ReferralBanner />
    </div>
  );
}
