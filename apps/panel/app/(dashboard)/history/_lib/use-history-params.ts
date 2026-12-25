"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { HISTORY_SOURCES } from "./sources";
import {
  applyHistoryPatch,
  EMPTY_FILTERS,
  HISTORY_PATH,
  historyHrefFromState,
  parseHistoryParams,
  toSourceId,
  type FilterKey,
  type HistoryPatch,
  type HistoryState,
} from "./search-params";

/** Drops filters/sort the target list can't apply, so they don't linger in
 * the URL (or light the "filters active" dot) after switching category. */
function pruneForSource(state: HistoryState): HistoryState {
  const source = HISTORY_SOURCES[toSourceId(state.type, state.category)];
  const filters = { ...EMPTY_FILTERS };
  source.filters.forEach((key) => {
    (filters as Record<FilterKey, unknown>)[key] = state.filters[key];
  });
  const sortable = source.columns.some(
    (c) => c.sortField === state.sort?.field
  );
  return { ...state, filters, sort: sortable ? state.sort : null };
}

export function hrefForPatch(state: HistoryState, patch: HistoryPatch) {
  return historyHrefFromState(pruneForSource(applyHistoryPatch(state, patch)));
}

/**
 * History list state, read from and written to the query string.
 *
 * Writes use `router.replace`: tab/filter/sort/page changes are refinements of
 * one screen, not new screens, so browser Back (and the in-page back button)
 * leaves the history page instead of stepping through every filter tweak.
 */
export function useHistoryParams() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const liveSearch = searchParams.toString();

  // With `cacheComponents`, the list stays mounted inside a hidden <Activity>
  // while a detail page is open, and keeps re-rendering against that page's
  // URL — which has no `?page=`, so the list would switch to page 1 without
  // its effects running. React Query's observer is left half-updated by that
  // render and, back on the list, serves page 1's selected rows under page 2's
  // key. Only follow the query string while the list route is the active one.
  const [search, setSearch] = useState(liveSearch);
  if (pathname === HISTORY_PATH && search !== liveSearch) {
    setSearch(liveSearch);
  }

  const state = useMemo(
    () => pruneForSource(parseHistoryParams(new URLSearchParams(search))),
    [search]
  );
  const source = HISTORY_SOURCES[toSourceId(state.type, state.category)];
  // Stable while filters/sort are unchanged, so query params stay memoized.
  const query = useMemo(
    () => ({ filters: state.filters, sort: state.sort }),
    [state.filters, state.sort]
  );

  const setParams = useCallback(
    (patch: HistoryPatch) => {
      router.replace(hrefForPatch(state, patch), { scroll: false });
    },
    [router, state]
  );

  const hasActiveFilters = source.filters.some((key) => state.filters[key]);

  return { state, source, query, setParams, hasActiveFilters };
}
