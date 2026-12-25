"use client";

import { ThemedImage } from "@/app/_components/themed-image";
import { Skeleton } from "@narbit/uikit";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useReferralCounts } from "@/app/profile/referrals/invites/_lib/use-referrals";

const SuccessFulInvites = () => {
  const { verified, isLoading } = useReferralCounts();

  return (
    <Link
      href={"/profile/referrals/invites"}
      className="relative flex h-full w-full cursor-pointer items-center justify-between rounded-xl border border-muted bg-background p-6"
    >
      <div>
        <div className="flex items-center gap-x-1">
          <div className="text-xs font-normal text-foreground">
            دعوت‌های موفق
          </div>
          <ChevronLeft className="h-4 w-4 text-foreground" />
        </div>

        <div className="mt-2.5 flex items-center gap-x-2">
          {isLoading ? (
            <Skeleton className="h-4 w-16" />
          ) : (
            <div className="text-sm font-bold text-foreground">
              {verified.toLocaleString("fa-IR")} نفر
            </div>
          )}
        </div>
      </div>

      <ThemedImage
        src={"/assets/images/profile/referral/invites-card-image.webp"}
        alt="card-image"
        width={140}
        height={96}
        className="absolute top-0 left-0 h-full! w-fit!"
      />
    </Link>
  );
};

export default SuccessFulInvites;
