"use client";

import {
  useInfiniteQuery,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import { otcSearchBaseCurrencies } from "@narbit/data/fetchers/otc";
import { getOtcSearchBaseCurrenciesQueryKey } from "@narbit/data/hooks/otc";
import type {
  OTCBaseCurrencyOutputDTOV1,
  OtcSearchBaseCurrenciesParams,
  SearchBaseCurrenciesOutputDTOV1,
} from "@narbit/data/model";
import {
  OTC_BASE_PAGE_SIZE,
  OTC_DEFAULT_BASE_PARAMS,
} from "./otc-base-currencies-params";

type BasesPage = {
  data: SearchBaseCurrenciesOutputDTOV1;
  status: number;
};

export type OtcSearchBaseCurrenciesInfiniteFilters = {
  search?: string | null;
  is_favorite?: boolean | null;
};

function getInfiniteFiltersKey(
  filters: OtcSearchBaseCurrenciesInfiniteFilters
) {
  return {
    search: filters.search?.trim() || undefined,
    is_favorite: filters.is_favorite ?? undefined,
    page_size: OTC_BASE_PAGE_SIZE,
  };
}

export function getOtcSearchBaseCurrenciesInfiniteQueryKey(
  userUuid: string,
  filters: OtcSearchBaseCurrenciesInfiniteFilters = {}
) {
  return [
    ...getOtcSearchBaseCurrenciesQueryKey(userUuid),
    "infinite",
    getInfiniteFiltersKey(filters),
  ] as const;
}

function isDefaultFilters(filters: OtcSearchBaseCurrenciesInfiniteFilters) {
  return !filters.search?.trim() && filters.is_favorite == null;
}

function unwrapBasesPage(page: BasesPage | undefined): {
  bases: OTCBaseCurrencyOutputDTOV1[];
  total: number;
} {
  if (!page || page.status !== 200) {
    return { bases: [], total: 0 };
  }
  return {
    bases: page.data.bases,
    total: page.data.total,
  };
}

export function flattenOtcBaseCurrencyPages(
  data: InfiniteData<BasesPage> | undefined
): OTCBaseCurrencyOutputDTOV1[] {
  if (!data) return [];
  return data.pages.flatMap((page) => unwrapBasesPage(page).bases);
}

/**
 * Infinite scroll over OTC base currencies.
 * Query key shares the Orval URL prefix so favorite invalidation still matches.
 */
export function useOtcSearchBaseCurrenciesInfinite(
  userUuid: string,
  filters: OtcSearchBaseCurrenciesInfiniteFilters = {},
  options?: { enabled?: boolean }
) {
  const queryClient = useQueryClient();
  const search = filters.search?.trim() || undefined;
  const isFavorite = filters.is_favorite ?? undefined;
  const defaultFilters = isDefaultFilters(filters);

  const query = useInfiniteQuery({
    queryKey: getOtcSearchBaseCurrenciesInfiniteQueryKey(userUuid, filters),
    initialPageParam: 1,
    enabled: Boolean(userUuid) && (options?.enabled ?? true),
    queryFn: async ({ pageParam, signal }) => {
      const params: OtcSearchBaseCurrenciesParams = {
        page: pageParam,
        page_size: OTC_BASE_PAGE_SIZE,
        ...(search ? { search } : {}),
        ...(isFavorite != null ? { is_favorite: isFavorite } : {}),
      };
      const res = await otcSearchBaseCurrencies(userUuid, params, { signal });
      return { data: res.data, status: res.status } satisfies BasesPage;
    },
    getNextPageParam: (lastPage, allPages, lastPageParam) => {
      const { total } = unwrapBasesPage(lastPage);
      const loaded = allPages.reduce(
        (acc, page) => acc + unwrapBasesPage(page).bases.length,
        0
      );
      if (loaded < total) {
        return lastPageParam + 1;
      }
      return undefined;
    },
    initialData: () => {
      if (!defaultFilters || !userUuid) return undefined;
      const cached = queryClient.getQueryData<BasesPage>(
        getOtcSearchBaseCurrenciesQueryKey(userUuid, OTC_DEFAULT_BASE_PARAMS)
      );
      if (!cached || cached.status !== 200) return undefined;
      return {
        pages: [cached],
        pageParams: [1],
      } satisfies InfiniteData<BasesPage, number>;
    },
  });

  const items = flattenOtcBaseCurrencyPages(query.data);

  return {
    ...query,
    items,
  };
}
