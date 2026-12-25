"use client";

import { useMemo } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import {
  getApiRouterTypeREFERRALSearchReferralsQueryKey,
  serializeSearchReferralsParams,
  useApiRouterTypeREFERRALSearchReferrals,
  type ReferralItemDTOV1,
} from "@narbit/data";
import { useProfileUser } from "@/components/profile";
import type { InviteTab } from "./search-params";

export const INVITES_PAGE_SIZE = 10;

/**
 * The API only offers `kyc_filter: all | not_verified` — there is no
 * `verified` filter — so the verified tab pages client-side over a single
 * window of the full list. `page_size` maxes out at 100 on the backend.
 */
const VERIFIED_WINDOW = 100;

interface ReferralsResult {
  items: ReferralItemDTOV1[];
  /** Rows available for this tab; for `verified` that is the windowed count. */
  total: number;
  totalPages: number;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  isPlaceholderData: boolean;
  refetch: () => void;
  /** True when the verified window hid rows past the first {@link VERIFIED_WINDOW}. */
  isWindowed: boolean;
}

export function useReferrals(tab: InviteTab, page: number): ReferralsResult {
  const { userUuid } = useProfileUser();
  const verified = tab === "verified";

  const params = useMemo(
    () =>
      serializeSearchReferralsParams(
        verified
          ? { kycFilter: "all", page: 1, pageSize: VERIFIED_WINDOW }
          : { kycFilter: "not_verified", page, pageSize: INVITES_PAGE_SIZE }
      ),
    [verified, page]
  );

  const query = useApiRouterTypeREFERRALSearchReferrals(userUuid, params, {
    query: {
      queryKey: getApiRouterTypeREFERRALSearchReferralsQueryKey(
        userUuid,
        params
      ),
      enabled: Boolean(userUuid),
      placeholderData: keepPreviousData,
    },
  });

  const payload = query.data?.status === 200 ? query.data.data : null;
  const apiTotal = payload?.total ?? 0;

  const { items, total } = useMemo(() => {
    const rows = payload?.items ?? [];
    if (!verified) return { items: rows, total: payload?.total ?? 0 };
    const matching = rows.filter((item) => item.is_more_than_basic_kyc);
    const start = (page - 1) * INVITES_PAGE_SIZE;
    return {
      items: matching.slice(start, start + INVITES_PAGE_SIZE),
      total: matching.length,
    };
  }, [verified, payload, page]);

  return {
    items,
    total,
    totalPages: Math.ceil(total / INVITES_PAGE_SIZE),
    // First payload only — paging keeps the previous rows on screen.
    isLoading: query.isLoading && !query.data,
    isFetching: query.isFetching,
    isError: query.isError,
    isPlaceholderData: query.isPlaceholderData,
    refetch: () => void query.refetch(),
    isWindowed: verified && apiTotal > VERIFIED_WINDOW,
  };
}

/**
 * Exact verified / pending counts for the referral summary cards.
 *
 * `kyc_filter` has no `verified` option, so the verified count is derived:
 * every referral minus the unverified ones. Both requests ask for a single row
 * — only `total` is read.
 */
export function useReferralCounts() {
  const { userUuid } = useProfileUser();

  const allParams = useMemo(
    () =>
      serializeSearchReferralsParams({
        kycFilter: "all",
        page: 1,
        pageSize: 1,
      }),
    []
  );
  const pendingParams = useMemo(
    () =>
      serializeSearchReferralsParams({
        kycFilter: "not_verified",
        page: 1,
        pageSize: 1,
      }),
    []
  );

  const allQuery = useApiRouterTypeREFERRALSearchReferrals(
    userUuid,
    allParams,
    {
      query: {
        queryKey: getApiRouterTypeREFERRALSearchReferralsQueryKey(
          userUuid,
          allParams
        ),
        enabled: Boolean(userUuid),
      },
    }
  );
  const pendingQuery = useApiRouterTypeREFERRALSearchReferrals(
    userUuid,
    pendingParams,
    {
      query: {
        queryKey: getApiRouterTypeREFERRALSearchReferralsQueryKey(
          userUuid,
          pendingParams
        ),
        enabled: Boolean(userUuid),
      },
    }
  );

  const total = allQuery.data?.status === 200 ? allQuery.data.data.total : 0;
  const pending =
    pendingQuery.data?.status === 200 ? pendingQuery.data.data.total : 0;

  return {
    total,
    pending,
    verified: Math.max(0, total - pending),
    isLoading: allQuery.isLoading || pendingQuery.isLoading,
    isError: allQuery.isError || pendingQuery.isError,
  };
}
