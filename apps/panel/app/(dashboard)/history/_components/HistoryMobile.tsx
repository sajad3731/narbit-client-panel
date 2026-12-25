"use client";

import StatefulText from "@/components/stateful-text/StatefulText";
import { Button, Skeleton } from "@narbit/uikit";
import { useWindowVirtualizer } from "@tanstack/react-virtual";
import { ChevronLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { memo, useCallback, useEffect, useState } from "react";
import type { AnyHistorySource } from "../_lib/sources";
import { EMPTY_FILTERS, historyHrefFromState } from "../_lib/search-params";
import { useInfiniteHistory } from "../_lib/use-history-list";
import type { useHistoryParams } from "../_lib/use-history-params";
import { CoinLogo, StatusPill } from "./cells";
import { HistoryBackButton, HistoryHeader } from "./HistoryHeader";
import { HistoryEmpty, HistoryError } from "./HistoryStates";

type HistoryParams = ReturnType<typeof useHistoryParams>;

/** py-6 + 32px logo / two text lines + 1px border. Rows are measured after
 * mount; this only has to be close enough for the first paint. */
const ROW_ESTIMATE_PX = 91;
const OVERSCAN = 6;
/** Start loading the next page this many rows before the end. */
const FETCH_AHEAD_ROWS = 5;

export function HistoryMobile({ params }: { params: HistoryParams }) {
  const { state, source, query, setParams, hasActiveFilters } = params;
  const {
    data,
    isLoading,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useInfiniteHistory(source, query);

  const listHref = historyHrefFromState({ ...state, page: 1 });

  let body: React.ReactNode;
  if (isError && !data) {
    body = <HistoryError onRetry={() => void refetch()} />;
  } else if (isLoading || !data) {
    body = <HistoryMobileSkeleton />;
  } else if (data.items.length === 0) {
    body = (
      <HistoryEmpty
        source={source}
        filtered={hasActiveFilters}
        onClearFilters={() => setParams({ filters: EMPTY_FILTERS })}
      />
    );
  } else {
    body = (
      <VirtualHistoryList
        // New list = new scroll model; don't carry measurements across.
        key={listHref}
        listHref={listHref}
        source={source}
        items={data.items}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        isFetchNextPageError={isFetchNextPageError}
        fetchNextPage={fetchNextPage}
      />
    );
  }

  return (
    <div className="w-full px-4 pt-5">
      <HistoryBackButton className="px-0!" />
      <HistoryHeader params={params} />
      <div className="mt-4 w-full">{body}</div>
    </div>
  );
}

// ---------------------------------------------------------- scroll restore

const SCROLL_KEY = "history:mobile-scroll";

function saveScroll(listHref: string) {
  try {
    sessionStorage.setItem(
      SCROLL_KEY,
      JSON.stringify({ href: listHref, y: window.scrollY })
    );
  } catch {
    // Storage blocked: user lands at the top of the list, nothing breaks.
  }
}

function takeScroll(listHref: string): number | null {
  try {
    const raw = sessionStorage.getItem(SCROLL_KEY);
    sessionStorage.removeItem(SCROLL_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as { href?: string; y?: number };
    return saved.href === listHref && typeof saved.y === "number"
      ? saved.y
      : null;
  } catch {
    return null;
  }
}

// ------------------------------------------------------------ virtual list

function VirtualHistoryList({
  listHref,
  source,
  items,
  hasNextPage,
  isFetchingNextPage,
  isFetchNextPageError,
  fetchNextPage,
}: {
  listHref: string;
  source: AnyHistorySource;
  items: unknown[];
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isFetchNextPageError: boolean;
  fetchNextPage: () => Promise<unknown>;
}) {
  // The page itself scrolls (window), so the list's offset from the document
  // top is the virtualizer's scrollMargin. Measured once via the ref callback.
  const [scrollMargin, setScrollMargin] = useState(0);
  const measureList = useCallback((el: HTMLUListElement | null) => {
    if (el) setScrollMargin(el.getBoundingClientRect().top + window.scrollY);
  }, []);

  const virtualizer = useWindowVirtualizer({
    count: items.length,
    estimateSize: () => ROW_ESTIMATE_PX,
    overscan: OVERSCAN,
    scrollMargin,
    getItemKey: (index) => source.getKey(items[index]),
  });
  const virtualItems = virtualizer.getVirtualItems();

  // Back from a detail page: the pages are still in the query cache, so the
  // list renders at full height immediately and the old offset is valid.
  useEffect(() => {
    const y = takeScroll(listHref);
    if (y !== null) window.scrollTo({ top: y });
  }, [listHref]);

  const lastIndex = virtualItems.at(-1)?.index ?? -1;
  useEffect(() => {
    if (!hasNextPage || isFetchingNextPage || isFetchNextPageError) return;
    if (lastIndex < items.length - FETCH_AHEAD_ROWS) return;
    void fetchNextPage();
  }, [
    lastIndex,
    items.length,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  ]);

  const onRowClick = useCallback(() => saveScroll(listHref), [listHref]);

  return (
    <>
      <ul
        ref={measureList}
        className="relative w-full"
        style={{ height: virtualizer.getTotalSize() }}
      >
        {virtualItems.map((row) => {
          const item = items[row.index];
          return (
            <li
              key={row.key}
              data-index={row.index}
              ref={virtualizer.measureElement}
              className="absolute top-0 left-0 w-full"
              style={{ transform: `translateY(${row.start - scrollMargin}px)` }}
            >
              <HistoryMobileRow
                source={source}
                item={item}
                isLast={row.index === items.length - 1}
                onClick={onRowClick}
              />
            </li>
          );
        })}
      </ul>

      <div className="flex min-h-14 items-center justify-center py-4">
        {isFetchingNextPage ? (
          <Loader2
            className="size-5 animate-spin text-muted-foreground"
            aria-label="در حال بارگذاری"
          />
        ) : isFetchNextPageError ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void fetchNextPage()}
          >
            تلاش مجدد
          </Button>
        ) : null}
      </div>
    </>
  );
}

const HistoryMobileRow = memo(function HistoryMobileRow({
  source,
  item,
  isLast,
  onClick,
}: {
  source: AnyHistorySource;
  item: unknown;
  isLast: boolean;
  onClick: () => void;
}) {
  const row = source.toMobileRow(item);
  return (
    <Link
      href={source.getHref(item)}
      onClick={onClick}
      className={
        "flex w-full items-center justify-between gap-x-2 py-6" +
        (isLast ? "" : " border-b border-border")
      }
    >
      <div className="flex min-w-0 items-center gap-x-4">
        <CoinLogo src={row.logo} size={32} />
        <div className="min-w-0">
          <div className="truncate text-sm font-bold text-foreground">
            {row.title}
          </div>
          <div className="mt-1.5 flex items-center gap-x-1">
            <div className="text-xs font-bold text-foreground">{row.code}</div>
            <StatefulText className="text-xs font-bold text-foreground">
              {row.amount}
            </StatefulText>
          </div>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-x-1">
        <StatusPill status={row.status} label={row.statusLabel} />
        <ChevronLeft className="h-6 w-6 stroke-1 text-muted-foreground" />
      </div>
    </Link>
  );
});

export function HistoryMobileSkeleton() {
  return (
    <div className="w-full" aria-busy="true">
      {Array.from({ length: 6 }, (_, i) => (
        <div
          key={i}
          className="flex w-full items-center justify-between border-b border-border py-6 last:border-none"
        >
          <div className="flex items-center gap-x-4">
            <Skeleton className="h-8 w-8 rounded-full" />
            <div>
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="mt-1.5 h-4 w-16 rounded-full" />
            </div>
          </div>
          <div className="flex items-center gap-x-1">
            <Skeleton className="h-6 w-14 rounded-full" />
            <ChevronLeft className="h-6 w-6 stroke-1 text-muted-foreground" />
          </div>
        </div>
      ))}
    </div>
  );
}
