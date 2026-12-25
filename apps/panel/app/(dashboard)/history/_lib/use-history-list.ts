"use client";

import { useAuthStore } from "@/lib/auth";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
  type InfiniteData,
  type Query,
} from "@tanstack/react-query";
import { useCallback, useEffect, useMemo } from "react";
import type { AnyHistorySource } from "./sources";
import type { HistoryPage, HistoryQuery } from "./sources/types";

export const DESKTOP_PAGE_SIZE = 5;
export const MOBILE_PAGE_SIZE = 20;

function useUserUuid() {
  return useAuthStore((s) => s.user?.id) ?? getStoredUserUuid() ?? "";
}

// Normalizing a page is pure, so cache it per raw page object: appending page
// N to an infinite list must not re-normalize pages 1..N-1.
const pageCache = new WeakMap<object, HistoryPage<unknown>>();

function toPageCached(
  source: AnyHistorySource,
  raw: object
): HistoryPage<unknown> {
  let page = pageCache.get(raw);
  if (!page) {
    page = source.toPage(raw);
    pageCache.set(raw, page);
  }
  return page;
}

function useBaseParams(source: AnyHistorySource, query: HistoryQuery) {
  return useMemo(() => source.buildParams(query), [source, query]);
}

/**
 * Desktop: one page at a time. While the next page (or a new filter) loads,
 * the previous rows stay on screen instead of flashing a skeleton — but only
 * for the same endpoint, so switching tabs never renders another list's rows
 * with the wrong columns.
 */
export function usePagedHistory(
  source: AnyHistorySource,
  query: HistoryQuery,
  page: number
) {
  const userUuid = useUserUuid();
  const queryClient = useQueryClient();
  const base = useBaseParams(source, query);
  const params = useMemo(
    () => ({ ...base, page, page_size: DESKTOP_PAGE_SIZE }),
    [base, page]
  );
  const queryKey = source.getQueryKey(userUuid, params);

  const select = useCallback(
    (raw: object) => toPageCached(source, raw),
    [source]
  );

  const result = useQuery({
    queryKey,
    queryFn: ({ signal }) => source.fetchPage(userUuid, params, { signal }),
    enabled: Boolean(userUuid),
    select,
    placeholderData: (previous: object | undefined, previousQuery?: Query) =>
      previousQuery?.queryKey[0] === queryKey[0] ? previous : undefined,
  });

  const total = result.data?.total;
  const totalPages = total ? Math.ceil(total / DESKTOP_PAGE_SIZE) : 0;

  // Warm the next page so "next" is instant.
  useEffect(() => {
    if (!userUuid || result.isPlaceholderData || page >= totalPages) return;
    const next = { ...base, page: page + 1, page_size: DESKTOP_PAGE_SIZE };
    void queryClient.prefetchQuery({
      queryKey: source.getQueryKey(userUuid, next),
      queryFn: ({ signal }) => source.fetchPage(userUuid, next, { signal }),
      // Speculative; if it fails the real fetch on click surfaces the error.
      meta: { suppressErrorToast: true },
    });
  }, [
    queryClient,
    source,
    userUuid,
    base,
    page,
    totalPages,
    result.isPlaceholderData,
  ]);

  return { ...result, totalPages };
}

/**
 * Mobile: pages are appended as the user scrolls. The key reuses the Orval
 * path as its first element so the transfer-history invalidation helpers
 * (prefix match on `queryKey[0]`) refresh this list too.
 */
export function useInfiniteHistory(
  source: AnyHistorySource,
  query: HistoryQuery
) {
  const userUuid = useUserUuid();
  const base = useBaseParams(source, query);

  const select = useCallback(
    (data: InfiniteData<object, number>) => {
      const seen = new Set<string>();
      const items: unknown[] = [];
      let total = 0;
      for (const raw of data.pages) {
        const page = toPageCached(source, raw);
        total = page.total;
        // Offset paging shifts when new rows land at the top while the user
        // scrolls; drop the repeat instead of rendering a duplicate key.
        for (const item of page.items) {
          const key = source.getKey(item);
          if (seen.has(key)) continue;
          seen.add(key);
          items.push(item);
        }
      }
      return { items, total };
    },
    [source]
  );

  return useInfiniteQuery({
    queryKey: [
      ...source.getQueryKey(userUuid, { ...base, page_size: MOBILE_PAGE_SIZE }),
      "infinite",
    ],
    queryFn: ({ pageParam, signal }) =>
      source.fetchPage(
        userUuid,
        { ...base, page: pageParam, page_size: MOBILE_PAGE_SIZE },
        { signal }
      ) as Promise<object>,
    initialPageParam: 1,
    getNextPageParam: (lastPage, _allPages, lastPageParam) => {
      const { items, total } = toPageCached(source, lastPage);
      if (items.length < MOBILE_PAGE_SIZE) return undefined;
      return lastPageParam * MOBILE_PAGE_SIZE < total
        ? lastPageParam + 1
        : undefined;
    },
    enabled: Boolean(userUuid),
    select,
  });
}
