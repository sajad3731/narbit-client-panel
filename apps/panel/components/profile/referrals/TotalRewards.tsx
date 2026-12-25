"use client";

import { ThemedImage } from "@/app/_components/themed-image";
import { Skeleton } from "@narbit/uikit";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useReportGetReferralTotalBonusNormalized } from "@narbit/data";
import { formatIrt } from "@narbit/utils";
import { useProfileUser } from "../use-profile-user";

const TotalRewards = () => {
  const { userUuid } = useProfileUser();
  const { data, isLoading } = useReportGetReferralTotalBonusNormalized(
    userUuid,
    { query: { enabled: Boolean(userUuid) } }
  );

  return (
    <Link
      href={"/profile/referrals/rewards"}
      className="relative flex h-full w-full cursor-pointer items-center justify-between rounded-xl border border-muted bg-background p-6"
    >
      <div>
        <div className="flex items-center gap-x-1">
          <div className="text-xs font-normal text-foreground">مجموع پاداش</div>
          <ChevronLeft className="h-4 w-4 text-foreground" />
        </div>
        <div className="mt-2.5 flex items-center gap-x-2">
          {isLoading ? (
            <Skeleton className="h-4 w-24" />
          ) : (
            <div className="text-sm font-bold text-foreground">
              {formatIrt(data?.data.total_bonus ?? "0")} تومان
            </div>
          )}
        </div>
      </div>

      <ThemedImage
        src={"/assets/images/profile/referral/rewards-card-image.webp"}
        alt="card-image"
        width={140}
        height={96}
        className="absolute top-0 left-0 h-full! w-fit!"
      />
    </Link>
  );
};

export default TotalRewards;
