/* eslint-disable @next/next/no-img-element -- remote CMS campaign images; sizes vary */
"use client";

import { Button, Skeleton } from "@narbit/uikit";
import { useIsMobile } from "@narbit/uikit/hooks/use-mobile";
import {
  decimalize,
  formatIrt,
  formatNumberWithCommas,
  mulIrt,
} from "@narbit/utils";

import {
  ChevronLeft,
  ChevronRight,
  CopyIcon,
  GiftIcon,
  Share2,
  UserPlus,
} from "lucide-react";
import { useUiElementsQuery } from "@/lib/api/ui-elements";
import CampaignTimer from "./CampaignTimer";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  CurrencyType,
  getApiRouterTypeREFERRALGetReferralConfigQueryKey,
  useApiRouterTypeREFERRALGetReferralConfig,
  useReportGetCampaignNormalized,
  type ReportCampaignNormalized,
} from "@narbit/data";
import { useProfileUser } from "@/components/profile";
import { useCopy } from "@/components/profile/referrals/_lib/use-copy";
import { useShareInvite } from "@/components/profile/referrals/_lib/use-share";
import { ApiError } from "@/components/api-error";
import StatefulText from "@/components/stateful-text/StatefulText";
import { RemoteLogoImage } from "@/components/remote-logo-image";
import { useBackStack } from "@/lib/back-stack";

/** Where the reward cards link — the referral rewards screen. */
const REWARDS_HREF = "/profile/referrals/rewards";

/**
 * A target of 0 (or none) means the bonus is paid per successful invite, so
 * there is no progress to track.
 */
const hasInviteTarget = (campaign: ReportCampaignNormalized): boolean =>
  (campaign.target_number ?? 0) > 0;

/** "۰.۰۰۵ تتر" — the bonus amount in the unit its currency meta names. */
const bonusLabel = (campaign: ReportCampaignNormalized): string =>
  `${formatNumberWithCommas(campaign.bonus_amount)} ${campaign.currency_type_meta.persian_name}`;

/** Whole seconds until `endedAt`, clamped at zero for a finished campaign. */
function secondsUntil(endedAt: string): number {
  const remaining = (new Date(endedAt).getTime() - Date.now()) / 1000;
  return Number.isFinite(remaining) ? Math.max(0, Math.floor(remaining)) : 0;
}

const CampaignsPage = () => {
  const { goBack } = useBackStack();
  const isMobile = useIsMobile();
  const params = useParams<{ uuid: string }>();
  const campaignUuid = params?.uuid ?? "";
  const { userUuid } = useProfileUser();
  const handleCopy = useCopy();
  const shareInvite = useShareInvite();

  const campaignQuery = useReportGetCampaignNormalized(userUuid, campaignUuid, {
    query: { enabled: Boolean(userUuid && campaignUuid) },
  });
  const campaign = campaignQuery.data?.data;

  const referralConfigQuery = useApiRouterTypeREFERRALGetReferralConfig(
    userUuid,
    {
      query: {
        enabled: Boolean(userUuid),
        queryKey: getApiRouterTypeREFERRALGetReferralConfigQueryKey(userUuid),
      },
    }
  );
  const referralConfig =
    referralConfigQuery.data?.status === 200
      ? referralConfigQuery.data.data
      : null;
  const referCode = referralConfig?.refer_code ?? "";
  const inviteLink = referralConfig?.invite_link ?? "";

  const isLoading = campaignQuery.isLoading;
  const invitedAmount = campaign?.all_referee_count ?? 0;
  const secondsLeft = campaign ? secondsUntil(campaign.ended_at) : 0;

  return (
    <div className="mx-auto pt-4 lg:max-w-[480px] lg:py-8">
      <div className="mx-auto w-full">
        <div className="w-full px-4 lg:px-0">
          <Button
            variant={"ghost"}
            className="h-5! p-0! text-muted-foreground hover:bg-transparent"
            onClick={() => void goBack()}
          >
            <ChevronRight className="h-4! w-4!" />
            بازگشت
          </Button>
        </div>
        <div className="mt-4 flex h-[calc(100dvh-94px)] w-full flex-col overflow-y-auto bg-background px-4 pb-[220px] lg:h-fit lg:rounded-3xl lg:p-6">
          {campaignQuery.isError && !campaign ? (
            <div className="flex h-[40dvh] w-full items-center justify-center">
              <ApiError retryFunction={() => void campaignQuery.refetch()} />
            </div>
          ) : (
            <>
              <div className="flex w-full flex-col items-center">
                <div className="w-full text-center text-lg font-bold text-foreground lg:text-start lg:text-xl">
                  کمپین دعوت از دوستان
                </div>

                <div className="mt-4 w-full overflow-hidden lg:mt-12">
                  <CampaignBanner />
                </div>

                {isLoading || !campaign ? (
                  <Skeleton className="mt-6! h-5 w-56" />
                ) : !hasInviteTarget(campaign) ? (
                  <div className="mt-6 w-full text-center text-sm font-normal text-foreground">
                    با هر دعوت موفق{" "}
                    <span className="font-medium text-[#FF5C00]">
                      {bonusLabel(campaign)}
                    </span>{" "}
                    پاداش بگیرید!
                  </div>
                ) : null}

                {isLoading || !campaign ? (
                  <Skeleton className="mt-6! h-5 w-56" />
                ) : hasInviteTarget(campaign) ? (
                  <div className="mt-6 w-full text-center text-sm font-normal text-foreground">
                    با {campaign.target_number} دعوت موفق{" "}
                    <span className="font-medium text-[#FF5C00]">
                      {bonusLabel(campaign)}
                    </span>{" "}
                    پاداش بگیرید!
                  </div>
                ) : null}

                {isLoading ? (
                  <Skeleton className="mt-6! h-16 w-full" />
                ) : (
                  secondsLeft > 0 && (
                    <div className="mt-6 flex w-full items-center justify-center gap-x-2.5 rounded-lg border border-muted p-3">
                      <div className="text-xs font-normal text-foreground">
                        فقط
                      </div>
                      <CampaignTimer
                        key={campaign?.ended_at}
                        initialSeconds={secondsLeft}
                      />
                      <div className="text-xs font-normal text-foreground">
                        مانده تا پایان کمپین
                      </div>
                    </div>
                  )
                )}
                {invitedAmount !== 0 && (
                  <div className="flex items-center gap-x-2 rounded-b-lg bg-primary-foreground px-3 py-2">
                    <UserPlus className="h-4 w-4 text-muted-foreground" />
                    <div className="text-xs font-normal text-foreground opacity-80">
                      تعداد افراد دعوت شده
                    </div>
                    <div className="text-xs font-normal text-foreground">
                      {formatNumberWithCommas(invitedAmount)} نفر
                    </div>
                  </div>
                )}

                <div className="mt-6 w-full text-sm font-bold text-foreground">
                  {campaign?.name ?? "دوستانتان را دعوت کنید و هدیه بگیرید"}
                </div>

                <div className="mt-2 w-full pb-6 text-xs font-normal text-foreground">
                  {campaign?.description ??
                    "اگر از تجربه خرید و سرمایه‌گذاری در ناربیت رضایت دارید، آن را با دوستانتان به اشتراک بگذارید و به ازای هر دعوت موفق پاداش بگیرید."}
                </div>
              </div>

              <div className="fixed bottom-0 left-0 mt-auto w-full bg-background pb-4 lg:static lg:mt-4 lg:pb-0">
                <div className="w-full px-4 lg:px-0">
                  {isLoading || !campaign ? (
                    <Skeleton className="h-20 w-full" />
                  ) : hasInviteTarget(campaign) ? (
                    <Progress
                      campaign={campaign}
                      target={campaign.target_number!}
                    />
                  ) : (
                    <CampaignRewards campaign={campaign} />
                  )}
                </div>
                <div className="mt-4 w-full border-t border-muted px-4 pt-4 lg:px-0">
                  <div className="flex w-full items-center justify-between rounded-lg bg-muted px-4 py-3">
                    <div className="text-sm font-normal text-muted-foreground">
                      کد دعوت شما
                    </div>

                    <div className="flex items-center gap-x-2">
                      {referralConfigQuery.isLoading ? (
                        <Skeleton className="h-4 w-20" />
                      ) : (
                        <div className="text-sm font-normal text-foreground">
                          {referCode || "-"}
                        </div>
                      )}
                      <Button
                        variant={"ghost"}
                        className="h-5! w-5! p-0!"
                        disabled={!referCode}
                        onClick={() => handleCopy("کد دعوت", referCode)}
                      >
                        <CopyIcon className="h-4! w-4! text-[#FF5C00]!" />
                      </Button>
                    </div>
                  </div>

                  <Button
                    size={isMobile ? "default" : "lg"}
                    className="mt-4 w-full"
                    disabled={!inviteLink}
                    onClick={() => void shareInvite({ referCode, inviteLink })}
                  >
                    <Share2 className="h-4! w-4!" />
                    اشتراک گذاری لینک دعوت
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CampaignsPage;

/**
 * Invite progress for a campaign with a target. Once the target is met the card
 * becomes the way into the rewards screen — hence the chevron.
 */
const Progress = ({
  campaign,
  target,
}: {
  campaign: ReportCampaignNormalized;
  target: number;
}) => {
  const achieved = campaign.authed_referee_count;
  const isCompleted = achieved >= target;
  const remaining = Math.max(0, target - achieved);
  const filledRatio = target > 0 ? Math.min(1, achieved / target) : 0;

  if (isCompleted) {
    return (
      <Link
        href={REWARDS_HREF}
        className="flex w-full items-center gap-x-4 rounded-lg bg-primary-foreground p-4"
      >
        <div className="flex flex-1 items-center gap-x-3">
          <GiftIcon className="h-6 w-6 text-[#16A34A]" />
          <div>
            <div className="text-xs font-normal text-[#16A34A]">
              شما {formatNumberWithCommas(achieved)} دعوت با موفقیت انجام
              داده‌اید!
            </div>
            <div className="mt-2 text-sm font-medium text-foreground">
              جایزه دریافتی شما: {bonusLabel(campaign)}
            </div>
          </div>
        </div>
        <ChevronLeft className="h-6 w-6 text-foreground" />
      </Link>
    );
  }

  return (
    <div className="flex w-full items-center gap-x-4 rounded-lg bg-primary-foreground p-4">
      <div className="flex-1">
        <div className="text-xs font-normal text-foreground">
          {formatNumberWithCommas(remaining)}/
          <span className="text-muted-foreground">
            {formatNumberWithCommas(target)}
          </span>{" "}
          دعوت موفق دیگر نیاز دارید تا جایزه را دریافت کنید
        </div>

        <div className="relative mt-4 h-1 w-full rounded-full bg-muted-foreground">
          <div
            className="absolute right-0 h-1 rounded-full bg-foreground transition-[width]"
            style={{ width: `${filledRatio * 100}%` }}
          />
        </div>
      </div>

      <GiftIcon className="h-6 w-6 stroke-1 text-[#FF5C00]" />
    </div>
  );
};

/**
 * Reward summary for a campaign with no invite target: the bonus is paid per
 * successful invite, so the card totals what those invites have earned so far.
 */
const CampaignRewards = ({
  campaign,
}: {
  campaign: ReportCampaignNormalized;
}) => {
  const meta = campaign.currency_type_meta;
  // The meta is remapped IRR → TMN, so its name is already "تومان" — which is
  // the unit, not a useful card title. Name the reward kind instead.
  const title =
    campaign.bonus_currency_type === CurrencyType.IRR
      ? "ریالی"
      : meta.persian_name;
  const earned = decimalize(campaign.authed_referee_count)
    .mul(campaign.bonus_amount)
    .toFixed();
  const earnedValue = mulIrt(
    campaign.bonus_irt_amount,
    campaign.authed_referee_count
  );

  return (
    <div className="w-full">
      <div className="flex w-full items-center justify-between">
        <div className="text-sm font-bold text-foreground">
          پاداش‌های دریافتی
        </div>
        <Link
          href={REWARDS_HREF}
          className="flex items-center text-sm font-normal text-foreground"
        >
          مشاهده همه
          <ChevronLeft className="h-4 w-4" />
        </Link>
      </div>
      <div className="mt-4 flex w-full items-stretch gap-x-2.5">
        <div className="flex flex-1 items-center gap-x-3 rounded-xl bg-primary-foreground px-3 py-2">
          <RemoteLogoImage
            src={meta.logo_url}
            alt={title}
            size={32}
            fallbackText={title}
          />
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1">
              <StatefulText className="text-xs font-normal text-foreground">
                {earned}
              </StatefulText>
              <div className="text-xs font-normal text-foreground">
                {meta.persian_name}
              </div>
            </div>
            <div className="text-xs font-normal text-muted-foreground">
              ≈ {formatIrt(earnedValue)} تومان
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CampaignBanner = () => {
  const { query } = useUiElementsQuery("CAMPAIGN");
  const bannerInfo = query.data?.data.items[0];
  return (
    <>
      {bannerInfo && bannerInfo?.file_url ? (
        <div className="w-full">
          <img
            src={bannerInfo?.file_url}
            alt="campaign-banner"
            className="w-full rounded-lg"
          />
        </div>
      ) : null}
    </>
  );
};
