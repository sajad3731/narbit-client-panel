"use client";

import React from "react";
import {
  getApiRouterTypeREFERRALGetReferralConfigQueryKey,
  useApiRouterTypeREFERRALGetReferralConfig,
} from "@narbit/data";
import { InviteRewardsCard, useProfileUser } from "@/components/profile";
import { FeatureGuard } from "@/components/features";
import SuccessFulInvites from "@/components/profile/referrals/SuccessFulInvites";
import TotalRewards from "@/components/profile/referrals/TotalRewards";

export default function ProfileReferralsPage() {
  // profile/layout.tsx guards the parent PROFILE key.
  return (
    <FeatureGuard feature="PROFILE_REFERRAL">
      <ProfileReferralsPageContent />
    </FeatureGuard>
  );
}

function ProfileReferralsPageContent() {
  const { userUuid } = useProfileUser();

  const referralConfigQuery = useApiRouterTypeREFERRALGetReferralConfig(
    userUuid,
    {
      query: {
        enabled: Boolean(userUuid),
        queryKey: getApiRouterTypeREFERRALGetReferralConfigQueryKey(userUuid),
      },
    }
  );

  // The referral list itself lives on /profile/referrals/invites; this hub only
  // needs the code, the invite link and the two summary cards.
  const referralConfig =
    referralConfigQuery.data?.status === 200
      ? referralConfigQuery.data.data
      : null;
  const referCode = referralConfig?.refer_code ?? "";
  const inviteLink = referralConfig?.invite_link ?? "";

  return (
    <div
      className="mx-auto flex w-[calc(100vw-32px)] max-w-[686px] flex-col gap-4"
      dir="rtl"
    >
      <div className="w-full bg-background lg:rounded-3xl lg:p-4">
        <InviteRewardsCard
          referCode={referCode}
          inviteLink={inviteLink}
          isLoading={referralConfigQuery.isLoading}
        />
      </div>
      <div className="flex w-full flex-col items-stretch gap-2 lg:flex-row">
        <SuccessFulInvites />
        <TotalRewards />
      </div>
    </div>
  );
}
