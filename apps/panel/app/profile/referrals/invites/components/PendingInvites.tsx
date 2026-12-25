import { useIsMobile } from "@narbit/uikit/hooks/use-mobile";
import MobileInviteItem from "./MobileInviteItem";
import { User } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { Skeleton } from "@narbit/uikit";
import { formatDate } from "@narbit/utils";
import type { ReferralItemDTOV1 } from "@narbit/data";
import { RefereesEmptyState } from "@/components/profile/referrals/ReferralEmptyState";
import { LazyMount } from "@/components/profile/referrals/LazyMount";
import { ReferralPagination } from "@/components/profile/referrals/ReferralPagination";
import { ApiError } from "@/components/api-error";
import { useReferrals } from "../_lib/use-referrals";
import { hrefForPatch } from "../_lib/use-invites-params";
import type { InvitesState } from "../_lib/search-params";

// Interaction-only: the drawer chunk loads the first time a row is tapped.
const MobileInviteDetailDrawer = dynamic(
  () => import("./MobileInviteDetailDrawer"),
  { ssr: false }
);

// Same element for every row — hoisted so the memoized rows keep their props.
const PENDING_ICON = <User className="h-4 w-4 text-muted-foreground" />;

const headerData: { id: number; title: string; width?: string }[] = [
  {
    id: 1,
    title: "کاربر",
  },
  {
    id: 2,
    title: "تاریخ دعوت",
  },
  {
    id: 3,
    title: "وضعیت",
  },
];

interface Props {
  page: number;
  state: InvitesState;
}

const PendingInvites = ({ page, state }: Props) => {
  const isMobile = useIsMobile();
  const { items, totalPages, isLoading, isError, isPlaceholderData, refetch } =
    useReferrals("pending", page);

  if (isError && items.length === 0) {
    return (
      <div className="flex h-[40dvh] w-full items-center justify-center">
        <ApiError retryFunction={refetch} />
      </div>
    );
  }

  if (!isLoading && items.length === 0) {
    return (
      <RefereesEmptyState description="دوست دعوت‌شده‌ای در انتظار احراز هویت نیست." />
    );
  }

  return (
    <>
      {isMobile ? (
        <PendingInvitesMobile
          referees={items}
          isLoading={isLoading}
          isStale={isPlaceholderData}
        />
      ) : (
        <PendingInvitesDesktop
          referees={items}
          isLoading={isLoading}
          isStale={isPlaceholderData}
        />
      )}
      <ReferralPagination
        page={page}
        totalPages={totalPages}
        hrefForPage={(next) => hrefForPatch(state, { page: next })}
      />
    </>
  );
};

export default PendingInvites;

const PendingInvitesDesktop = ({
  referees,
  isLoading,
  isStale,
}: {
  referees: ReferralItemDTOV1[];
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
          : referees.map((referee) => (
              <div
                key={referee.user_referral_uuid}
                className="flex w-full items-center gap-x-2 border-b border-border py-10 last:border-none"
              >
                <div
                  className="flex-1 text-right text-xs font-medium text-foreground"
                  dir="ltr"
                >
                  {referee.masked_phone}
                </div>
                <div className="flex-1 text-center text-xs font-medium text-muted-foreground">
                  {formatDate(referee.referral_created_at)}
                </div>
                <div className="flex flex-1 items-center justify-center">
                  <div className="w-fit rounded-full bg-secondary px-2.5 py-0.5 text-center text-xs font-medium text-muted-foreground">
                    در انتظار احراز هویت
                  </div>
                </div>
              </div>
            ))}
      </div>
    </div>
  );
};

const PendingInvitesMobile = ({
  referees,
  isLoading,
  isStale,
}: {
  referees: ReferralItemDTOV1[];
  isLoading: boolean;
  isStale: boolean;
}) => {
  const [selectedReferral, setSelectedReferral] =
    useState<ReferralItemDTOV1 | null>(null);

  const closeMobileInviteDetailDrawer = useCallback(() => {
    setSelectedReferral(null);
  }, []);

  // Stable identity — rows are memoized, so a per-row closure would defeat it.
  const selectReferee = useCallback(
    (userReferralUuid: string) =>
      setSelectedReferral(
        referees.find((item) => item.user_referral_uuid === userReferralUuid) ??
          null
      ),
    [referees]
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
          : referees.map((referee) => (
              <MobileInviteItem
                key={referee.user_referral_uuid}
                icon={PENDING_ICON}
                title={referee.masked_phone}
                date={formatDate(referee.referral_created_at)}
                statusText="در انتظار احراز هویت"
                itemId={referee.user_referral_uuid}
                onSelect={selectReferee}
              />
            ))}
      </div>
      <LazyMount when={!!selectedReferral}>
        <MobileInviteDetailDrawer
          isOpen={!!selectedReferral}
          onClose={closeMobileInviteDetailDrawer}
          referral={selectedReferral}
        />
      </LazyMount>
    </>
  );
};
