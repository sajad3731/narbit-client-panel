"use client";

import TableSortIcon from "@/components/table-sort-icon/TableSortIcon";
import {
  buttonVariants,
  cn,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  Skeleton,
} from "@narbit/uikit";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { memo, useEffect } from "react";
import type { AnyHistorySource, HistoryColumn } from "../_lib/sources";
import {
  EMPTY_FILTERS,
  type HistorySort,
  type SortField,
} from "../_lib/search-params";
import { DESKTOP_PAGE_SIZE, usePagedHistory } from "../_lib/use-history-list";
import {
  hrefForPatch,
  type useHistoryParams,
} from "../_lib/use-history-params";
import { HistoryBackButton, HistoryHeader } from "./HistoryHeader";
import { HistoryEmpty, HistoryError } from "./HistoryStates";

type HistoryParams = ReturnType<typeof useHistoryParams>;

export function HistoryDesktop({ params }: { params: HistoryParams }) {
  const { state, source, query, setParams, hasActiveFilters } = params;
  const { data, isLoading, isError, refetch, isPlaceholderData, totalPages } =
    usePagedHistory(source, query, state.page);

  // A stale `?page=` past the end (rows were deleted, or a hand-edited URL)
  // would show an empty table with no way back; clamp it.
  const pageOutOfRange = Boolean(
    data && totalPages > 0 && state.page > totalPages
  );
  useEffect(() => {
    if (pageOutOfRange && !isPlaceholderData) setParams({ page: totalPages });
  }, [pageOutOfRange, isPlaceholderData, totalPages, setParams]);

  const toggleSort = (field: SortField) => {
    const current = state.sort?.field === field ? state.sort.order : null;
    const next: HistorySort | null =
      current === null
        ? { field, order: "asc" }
        : current === "asc"
          ? { field, order: "desc" }
          : null;
    setParams({ sort: next });
  };

  let body: React.ReactNode;
  if (isError && !data) {
    body = <HistoryError onRetry={() => void refetch()} />;
  } else if (data && data.items.length === 0 && !pageOutOfRange) {
    body = (
      <HistoryEmpty
        source={source}
        filtered={hasActiveFilters}
        onClearFilters={() => setParams({ filters: EMPTY_FILTERS })}
      />
    );
  } else {
    body = (
      <HistoryTable
        source={source}
        items={data?.items}
        isLoading={isLoading}
        isStale={isPlaceholderData}
        sort={state.sort}
        onSort={toggleSort}
      />
    );
  }

  return (
    <div className="w-full">
      <div className="mx-auto w-full max-w-[1072px] px-4 py-8">
        <HistoryBackButton />
        <div className="my-4 min-h-[598px] w-full rounded-3xl bg-background p-6">
          <HistoryHeader params={params} />
          <div className="mt-8 w-full">{body}</div>
        </div>
        {totalPages > 1 && (
          <HistoryPagination params={params} totalPages={totalPages} />
        )}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------- table

const DETAIL_COLUMN_CLASS = "w-11 flex-none flex items-center";

function cellClass(column: HistoryColumn<unknown>, index: number) {
  return cn(
    "flex items-center min-w-0",
    column.width ? `${column.width} flex-none` : "flex-1",
    index === 0 ? "justify-start gap-x-2" : "justify-center gap-x-1.5"
  );
}

function HistoryTable({
  source,
  items,
  isLoading,
  isStale,
  sort,
  onSort,
}: {
  source: AnyHistorySource;
  items: unknown[] | undefined;
  isLoading: boolean;
  isStale: boolean;
  sort: HistorySort | null;
  onSort: (field: SortField) => void;
}) {
  return (
    <div className="w-full">
      <div className="flex w-full items-center gap-x-2">
        {source.columns.map((column, index) => {
          const title = (
            <span className="text-sm font-medium text-muted-foreground">
              {column.title}
            </span>
          );
          const sortField = column.sortField;
          if (!sortField) {
            return (
              <div key={column.id} className={cellClass(column, index)}>
                {title}
              </div>
            );
          }
          const order = sort?.field === sortField ? sort.order : null;
          return (
            <div key={column.id} className={cellClass(column, index)}>
              <button
                type="button"
                className="flex cursor-pointer items-center gap-x-1"
                onClick={() => onSort(sortField)}
                aria-label={`مرتب‌سازی بر اساس ${column.title}`}
                aria-pressed={order !== null}
              >
                {title}
                <TableSortIcon
                  type={
                    order === "asc" ? "up" : order === "desc" ? "down" : "all"
                  }
                />
              </button>
            </div>
          );
        })}
        <div className={cn(DETAIL_COLUMN_CLASS, "justify-center")}>
          <span className="text-sm font-medium text-muted-foreground">
            جزییات
          </span>
        </div>
      </div>

      {isLoading || !items ? (
        <HistoryTableSkeleton columns={source.columns} />
      ) : (
        <ul
          className={cn(
            "mt-1 w-full transition-opacity",
            isStale && "pointer-events-none opacity-60"
          )}
          aria-busy={isStale}
        >
          {items.map((item) => (
            <HistoryTableRow
              key={source.getKey(item)}
              source={source}
              item={item}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

const HistoryTableRow = memo(function HistoryTableRow({
  source,
  item,
}: {
  source: AnyHistorySource;
  item: unknown;
}) {
  return (
    <li className="border-b border-border last:border-none">
      <Link
        href={source.getHref(item)}
        className="flex w-full items-center gap-x-2 py-7"
      >
        {source.columns.map((column, index) => (
          <div key={column.id} className={cellClass(column, index)}>
            {column.render(item)}
          </div>
        ))}
        <div className={cn(DETAIL_COLUMN_CLASS, "flex-row-reverse")}>
          <ChevronLeft className="h-4 w-4 text-muted-foreground" />
        </div>
      </Link>
    </li>
  );
});

function HistoryTableSkeleton({
  columns,
}: {
  columns: HistoryColumn<unknown>[];
}) {
  return (
    <div className="mt-1 w-full" aria-busy="true">
      {Array.from({ length: DESKTOP_PAGE_SIZE }, (_, row) => (
        <div
          key={row}
          className="flex w-full items-center gap-x-2 border-b border-border py-7 last:border-none"
        >
          {columns.map((column, index) => (
            <div key={column.id} className={cellClass(column, index)}>
              {index === 0 && <Skeleton className="h-6 w-6 rounded-full" />}
              <Skeleton className="h-4 w-14 rounded-full" />
            </div>
          ))}
          <div className={cn(DETAIL_COLUMN_CLASS, "flex-row-reverse")}>
            <ChevronLeft className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
      ))}
    </div>
  );
}

// -------------------------------------------------------------- pagination

function getVisiblePages(totalPages: number, currentPage: number) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: (number | "ellipsis")[] = [1];
  if (currentPage > 3) pages.push("ellipsis");
  for (
    let i = Math.max(2, currentPage - 1);
    i <= Math.min(totalPages - 1, currentPage + 1);
    i++
  ) {
    pages.push(i);
  }
  if (currentPage < totalPages - 2) pages.push("ellipsis");
  pages.push(totalPages);
  return pages;
}

function PageLink({
  params,
  page,
  disabled,
  isActive,
  label,
  children,
}: {
  params: HistoryParams;
  page: number;
  disabled?: boolean;
  isActive?: boolean;
  label?: string;
  children: React.ReactNode;
}) {
  const className = cn(
    buttonVariants({ variant: isActive ? "outline" : "ghost", size: "icon" }),
    disabled && "pointer-events-none opacity-50"
  );
  if (disabled) {
    return (
      <span className={className} aria-disabled="true" aria-label={label}>
        {children}
      </span>
    );
  }
  return (
    <Link
      href={hrefForPatch(params.state, { page })}
      replace
      scroll={false}
      prefetch={false}
      aria-current={isActive ? "page" : undefined}
      aria-label={label}
      className={className}
    >
      {children}
    </Link>
  );
}

function HistoryPagination({
  params,
  totalPages,
}: {
  params: HistoryParams;
  totalPages: number;
}) {
  const current = params.state.page;
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PageLink
            params={params}
            page={current - 1}
            disabled={current <= 1}
            label="صفحه قبل"
          >
            <ChevronRight className="h-5 w-5" />
          </PageLink>
        </PaginationItem>
        {getVisiblePages(totalPages, current).map((page, idx) =>
          page === "ellipsis" ? (
            <PaginationItem key={`ellipsis-${idx}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={page}>
              <PageLink params={params} page={page} isActive={page === current}>
                {page}
              </PageLink>
            </PaginationItem>
          )
        )}
        <PaginationItem>
          <PageLink
            params={params}
            page={current + 1}
            disabled={current >= totalPages}
            label="صفحه بعد"
          >
            <ChevronLeft className="h-5 w-5" />
          </PageLink>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
