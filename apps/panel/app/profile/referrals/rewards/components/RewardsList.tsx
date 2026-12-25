import StatefulText from "@/components/stateful-text/StatefulText";
import { useIsMobile } from "@narbit/uikit/hooks/use-mobile";
import { ArrowDownLeft } from "lucide-react";
import { formatNumberWithCommas, formatDate } from "@narbit/utils";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { Skeleton } from "@narbit/uikit";
import type { CampaignBonusNormalized } from "@narbit/data";
import MobileRewardItem from "./MobileRewardItem";
import { RewardsEmptyState } from "@/components/profile/referrals/ReferralEmptyState";
import { LazyMount } from "@/components/profile/referrals/LazyMount";
import { ReferralPagination } from "@/components/profile/referrals/ReferralPagination";
import { ApiError } from "@/components/api-error";
import { useCampaignBonuses } from "../_lib/use-campaign-bonuses";
import { hrefForPatch } from "../_lib/use-rewards-params";
import type { RewardsState } from "../_lib/search-params";

// Interaction-only: the drawer chunk loads the first time a row is tapped.
const MobileRewardDetailDrawer = dynamic(
  () => import("./MobileRewardDetailDrawer"),
  { ssr: false }
);

// Same element for every row — hoisted so the memoized rows keep their props.
const BONUS_ICON = <ArrowDownLeft className="h-4 w-4 text-[#22C55E]" />;

const headerData: { id: number; title: string; width?: string }[] = [
  {
    id: 1,
    title: "عنوان پاداش دریافتی",
  },
  {
    id: 2,
    title: "پاداش دریافتی",
  },
  {
    id: 3,
    title: "تاریخ واریز پاداش",
  },
];

interface Props {
  state: RewardsState;
}

const RewardsList = ({ state }: Props) => {
  const isMobile = useIsMobile();
  const {
    bonuses,
    totalPages,
    isLoading,
    isError,
    isPlaceholderData,
    refetch,
  } = useCampaignBonuses(state.page);

  if (isError && bonuses.length === 0) {
    return (
      <div className="flex h-[40dvh] w-full items-center justify-center">
        <ApiError retryFunction={refetch} />
      </div>
    );
  }

  if (!isLoading && bonuses.length === 0) {
    return <RewardsEmptyState />;
  }

  return (
    <>
      {isMobile ? (
        <RewardsListMobile
          bonuses={bonuses}
          isLoading={isLoading}
          isStale={isPlaceholderData}
        />
      ) : (
        <RewardsListDesktop
          bonuses={bonuses}
          isLoading={isLoading}
          isStale={isPlaceholderData}
        />
      )}
      <ReferralPagination
        page={state.page}
        totalPages={totalPages}
        hrefForPage={(next) => hrefForPatch(state, { page: next })}
      />
    </>
  );
};

export default RewardsList;

const RewardsListDesktop = ({
  bonuses,
  isLoading,
  isStale,
}: {
  bonuses: CampaignBonusNormalized[];
  isLoading: boolean;
  isStale: boolean;
}) => {
  return (
    <div className="w-full pt-4">
      <div className="flex w-full items-center gap-x-2">
        {headerData.map((item, index) => (
          <div
            key={item.id}
            className={`${item.width ?? "flex-1"} flex ${index === 0 ? "items-center" : "items-center justify-center"}`}
          >
            <div className="text-sm font-medium text-muted-foreground">
              {item.title}
            </div>
          </div>
        ))}
      </div>

      {/* Dim rather than flash a skeleton while a new page loads. */}
      <div
        className={`w-full ${isStale ? "pointer-events-none opacity-60" : ""}`}
        aria-busy={isStale || undefined}
      >
        {isLoading
          ? [1, 2, 3].map((item) => (
              <div
                key={item}
                className="flex w-full items-center gap-x-2 border-b border-border py-10 last:border-none"
              >
                {headerData.map((cell, index) => (
                  <div
                    key={cell.id}
                    className={`flex flex-1 ${index === 0 ? "" : "justify-center"}`}
                  >
                    <Skeleton className="h-4 w-20" />
                  </div>
                ))}
              </div>
            ))
          : bonuses.map((bonus) => (
              <div
                key={bonus.campaign_payout_uuid}
                className="flex w-full items-center gap-x-2 border-b border-border py-10 last:border-none"
              >
                <div className="flex-1 text-right text-xs font-medium text-foreground">
                  {bonus.campaign_title}
                </div>
                <div className="flex flex-1 items-center justify-center gap-x-1">
                  <StatefulText className="text-xs font-medium text-foreground">
                    {bonus.amount}
                  </StatefulText>
                  <div className="text-xs font-medium text-foreground">
                    {bonus.currency_type_meta.persian_name}
                  </div>
                </div>
                <div className="flex-1 text-center text-xs font-medium text-foreground">
                  {formatDate(bonus.created_at)}
                </div>
              </div>
            ))}
      </div>
    </div>
  );
};

const RewardsListMobile = ({
  bonuses,
  isLoading,
  isStale,
}: {
  bonuses: CampaignBonusNormalized[];
  isLoading: boolean;
  isStale: boolean;
}) => {
  const [selectedPayoutUuid, setSelectedPayoutUuid] = useState<string | null>(
    null
  );

  const closeMobileRewardDetailDrawer = useCallback(() => {
    setSelectedPayoutUuid(null);
  }, []);

  // Stable identity — rows are memoized, so a per-row closure would defeat it.
  const selectBonus = useCallback(
    (campaignPayoutUuid: string) => setSelectedPayoutUuid(campaignPayoutUuid),
    []
  );

  return (
    <>
      <div
        className={`w-full py-2 ${isStale ? "pointer-events-none opacity-60" : ""}`}
        aria-busy={isStale || undefined}
      >
        {isLoading
          ? [1, 2, 3, 4].map((item) => (
              <Skeleton key={item} className="mb-2! h-[74px] w-full" />
            ))
          : bonuses.map((bonus) => (
              <MobileRewardItem
                key={bonus.campaign_payout_uuid}
                icon={BONUS_ICON}
                title={bonus.campaign_title}
                date={formatDate(bonus.created_at)}
                statusText={`${formatNumberWithCommas(bonus.amount)} ${bonus.currency_type_meta.persian_name}`}
                statusClassName="text-[#22C55E]"
                itemId={bonus.campaign_payout_uuid}
                onSelect={selectBonus}
              />
            ))}
      </div>
      <LazyMount when={!!selectedPayoutUuid}>
        <MobileRewardDetailDrawer
          isOpen={!!selectedPayoutUuid}
          onClose={closeMobileRewardDetailDrawer}
          campaignPayoutUuid={selectedPayoutUuid}
        />
      </LazyMount>
    </>
  );
};
