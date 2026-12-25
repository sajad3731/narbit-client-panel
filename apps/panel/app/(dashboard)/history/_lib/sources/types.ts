import type { QueryKey } from "@tanstack/react-query";
import type { ReactNode } from "react";
import type {
  FilterKey,
  HistoryFilters,
  HistorySort,
  SortField,
  SourceId,
  StatusGroup,
} from "../search-params";

export interface HistoryPage<TItem> {
  items: TItem[];
  total: number;
}

export interface PageParams {
  page?: number;
  page_size?: number;
}

export interface HistoryColumn<TItem> {
  id: string;
  title: string;
  /** Header becomes a sort toggle for this field. */
  sortField?: SortField;
  /** Fixed width class instead of `flex-1`. */
  width?: string;
  render: (item: TItem) => ReactNode;
}

/** Everything the mobile row shows; the markup is shared by all sources. */
export interface MobileRowModel {
  logo: string | null | undefined;
  title: string;
  code: string;
  amount: string;
  status: StatusGroup;
  /** Overrides the group's label on the pill (e.g. "لغو شده"). */
  statusLabel?: string;
}

export interface HistoryQuery {
  filters: HistoryFilters;
  sort: HistorySort | null;
}

/**
 * One history list: how to fetch it, how to map URL state to API params, and
 * how to render a row. `TRaw` is the Orval response kept raw in the cache —
 * normalization happens in `toPage` via `select`, so a cache entry shared with
 * another screen through the same Orval key is never normalized twice.
 */
export interface HistorySource<TParams extends PageParams, TRaw, TItem> {
  id: SourceId;
  filters: readonly FilterKey[];
  getQueryKey: (userUuid: string, params: TParams) => QueryKey;
  fetchPage: (
    userUuid: string,
    params: TParams,
    init: RequestInit
  ) => Promise<TRaw>;
  /** API params for the URL state, without `page` / `page_size`. */
  buildParams: (query: HistoryQuery) => Omit<TParams, "page" | "page_size">;
  toPage: (raw: TRaw) => HistoryPage<TItem>;
  getKey: (item: TItem) => string;
  getHref: (item: TItem) => string;
  columns: HistoryColumn<TItem>[];
  toMobileRow: (item: TItem) => MobileRowModel;
  empty: { description: string; action?: { label: string; href: string } };
}

export function defineSource<TParams extends PageParams, TRaw, TItem>(
  source: HistorySource<TParams, TRaw, TItem>
): HistorySource<TParams, TRaw, TItem> {
  return source;
}

// The registry mixes item types; components only ever pass a source's own
// items back to that source, so erasing the generics at the boundary is safe.
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- heterogeneous source registry; item/filter types vary per source
export type AnyHistorySource = HistorySource<PageParams, any, any>;
