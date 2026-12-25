"use client";

import React, {
  useDeferredValue,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Button, SearchBar, Spinner } from "@narbit/uikit";
import { ChevronLeft } from "lucide-react";
import { useDebounce } from "@/lib/hooks/useDebounce";

export interface CryptoListStatus {
  isProfileUnavailable: boolean;
  isLoading: boolean;
  isError: boolean;
  errorMessage: string | null;
}

export interface CryptoStepListLabels {
  search: string;
  searchClear: string;
  profileUnavailable: string;
  /** Fallback when the API gives no message of its own. */
  error: string;
  retry: string;
  next: string;
}

interface CryptoStepListProps {
  labels: CryptoStepListLabels;
  status: CryptoListStatus;
  onRetry: () => void;
  isNextDisabled: boolean;
  onNext: () => void;
  /** Warms the next step's chunk on hover/focus of the CTA. */
  onNextPreload?: () => void;
  /**
   * Fires on every keystroke. Currency search uses this to show loading
   * immediately while the debounce window is open.
   */
  onQueryChange?: (query: string) => void;
  /**
   * Fires with a debounced search string (300ms). Currency steps use this for
   * API search; network steps can ignore it and filter client-side.
   */
  onDebouncedQueryChange?: (query: string) => void;
  rootClassName: string;
  listClassName: string;
  /**
   * Deposit renders the CTA inside the scroll container (absolute bottom),
   * withdraw renders it as a sibling. Both are load-bearing for layout.
   */
  ctaPlacement: "inside-list" | "after-list";
  /** Shown instead of the default spinner while `status.isLoading`. */
  loadingFallback?: ReactNode;
  /**
   * Analytics id stem for this step (e.g. "deposit-crypto-currency-step").
   * Search, retry and the CTA derive their ids from it — see
   * docs/ANALYTICS_IDS.md §4.
   */
  analyticsId: string;
  children: (deferredQuery: string) => ReactNode;
}

/**
 * Search + request-state + CTA scaffold shared by the currency and network
 * steps of both crypto flows. Owns the query state; the caller renders the
 * list for a given deferred query (client filter) and/or reacts to
 * `onDebouncedQueryChange` for API search.
 */
export function CryptoStepList({
  labels,
  status,
  onRetry,
  isNextDisabled,
  onNext,
  onNextPreload,
  onQueryChange,
  onDebouncedQueryChange,
  rootClassName,
  listClassName,
  ctaPlacement,
  loadingFallback,
  analyticsId,
  children,
}: CryptoStepListProps) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    onQueryChange?.(query);
  }, [query, onQueryChange]);

  useEffect(() => {
    onDebouncedQueryChange?.(debouncedQuery);
  }, [debouncedQuery, onDebouncedQueryChange]);

  const setSearchQuery = (next: string) => {
    setQuery(next);
  };

  const body = status.isProfileUnavailable ? (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 py-16">
      <p className="text-sm text-muted-foreground">
        {labels.profileUnavailable}
      </p>
    </div>
  ) : status.isLoading ? (
    (loadingFallback ?? (
      <div className="flex flex-1 items-center justify-center py-16">
        <Spinner className="size-5" />
      </div>
    ))
  ) : status.isError ? (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 py-16">
      <p className="text-sm text-muted-foreground">
        {status.errorMessage ?? labels.error}
      </p>
      <Button
        variant="outline"
        onClick={onRetry}
        data-attr={`${analyticsId}-retry-btn-retry-list`}
        id={`${analyticsId}-retry-btn-retry-list`}
      >
        {labels.retry}
      </Button>
    </div>
  ) : (
    children(deferredQuery)
  );

  const cta = (
    <div className="fixed right-0 bottom-0 w-full bg-background p-4 lg:absolute lg:p-0">
      <Button
        className="w-full"
        disabled={isNextDisabled}
        onClick={onNext}
        onMouseEnter={onNextPreload}
        onFocus={onNextPreload}
        data-attr={`${analyticsId}-next-btn-go-to-next-step`}
        id={`${analyticsId}-next-btn-go-to-next-step`}
      >
        {labels.next}
        <ChevronLeft className="h-4 w-4" />
      </Button>
    </div>
  );

  return (
    <div className={rootClassName}>
      <SearchBar
        className="w-full"
        placeholder={labels.search}
        clearAriaLabel={labels.searchClear}
        value={query}
        onChange={(event) => setSearchQuery(event.target.value)}
        onClear={() => setSearchQuery("")}
        id={`${analyticsId}-search-input-search-options`}
        data-attr={`${analyticsId}-search-input-search-options`}
      />
      <div className={listClassName}>
        {body}
        {ctaPlacement === "inside-list" ? cta : null}
      </div>
      {ctaPlacement === "after-list" ? cta : null}
    </div>
  );
}
