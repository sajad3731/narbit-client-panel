"use client";

import { useMemo } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import {
  getApiRouterTypeMARKETINGSearchCampaignBonusQueryKey,
  serializeSearchCampaignBonusParams,
  useApiRouterTypeMARKETINGSearchCampaignBonusNormalized,
  type CampaignBonusNormalized,
} from "@narbit/data";
import { useProfileUser } from "@/components/profile";

export const REWARDS_PAGE_SIZE = 10;

interface CampaignBonusesResult {
  bonuses: CampaignBonusNormalized[];
  totalCount: number;
  totalPages: number;
  isLoading: boolean;
  isError: boolean;
  isPlaceholderData: boolean;
  refetch: () => void;
}

/**
 * Campaign bonus payouts — the feed behind the rewards list. Amounts arrive
 * already converted to Toman (and the IRR meta remapped to TMN) by the
 * normalized hook, so nothing here divides by ten.
 */
export function useCampaignBonuses(page: number): CampaignBonusesResult {
  const { userUuid } = useProfileUser();

  const params = useMemo(
    () =>
      serializeSearchCampaignBonusParams({ page, pageSize: REWARDS_PAGE_SIZE }),
    [page]
  );

  const query = useApiRouterTypeMARKETINGSearchCampaignBonusNormalized(
    userUuid,
    params,
    {
      query: {
        queryKey: getApiRouterTypeMARKETINGSearchCampaignBonusQueryKey(
          userUuid,
          params
        ),
        enabled: Boolean(userUuid),
        placeholderData: keepPreviousData,
      },
    }
  );

  // This payload counts with `total_count`; the referral endpoints use `total`.
  const totalCount = query.data?.data.total_count ?? 0;

  return {
    bonuses: query.data?.data.items ?? [],
    totalCount,
    totalPages: Math.ceil(totalCount / REWARDS_PAGE_SIZE),
    // First payload only — paging keeps the previous rows on screen.
    isLoading: query.isLoading && !query.data,
    isError: query.isError,
    isPlaceholderData: query.isPlaceholderData,
    refetch: () => void query.refetch(),
  };
}
