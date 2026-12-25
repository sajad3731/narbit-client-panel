"use client";

/**
 * Currency list search against deposit/withdraw options APIs.
 * Provider keeps an unsearched options query for selection/network resolution;
 * currency UI uses a second query keyed by the debounced search string.
 */

import { useCallback, useMemo, useState } from "react";
import {
  useApiRouterTypeCRYPTOGetWithdrawOptionsNormalized,
  useApiRouterTypeWALLETGetDepositOptionsNormalized,
  type DepositCurrencyOptionNormalized,
  type WithdrawCurrencyOptionNormalized,
} from "@narbit/data";
import { extractApiErrorMessage } from "@/lib/api/error-message";
import type { CryptoListStatus } from "./CryptoStepList";

type ListStatus = CryptoListStatus & { refetch: () => void };

function useCurrencySearchState() {
  const [liveQuery, setLiveQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  const onQueryChange = useCallback((query: string) => {
    setLiveQuery(query);
  }, []);

  const onDebouncedQueryChange = useCallback((query: string) => {
    setDebouncedQuery(query);
  }, []);

  const live = liveQuery.trim();
  const search = debouncedQuery.trim();

  return {
    search,
    /** True while the typed value hasn't caught up to the debounced value yet. */
    isDebouncePending: live !== search,
    onQueryChange,
    onDebouncedQueryChange,
  };
}

function buildSearchStatus(args: {
  baseStatus: ListStatus;
  searching: boolean;
  isDebouncePending: boolean;
  isPending: boolean;
  isFetching: boolean;
  isError: boolean;
  error: unknown;
  fallbackError: string;
  refetch: () => void;
}): ListStatus {
  const {
    baseStatus,
    searching,
    isDebouncePending,
    isPending,
    isFetching,
    isError,
    error,
    fallbackError,
    refetch,
  } = args;

  const showSearchLoading =
    !baseStatus.isProfileUnavailable &&
    (isDebouncePending || (searching && (isPending || isFetching)));

  if (!searching && !isDebouncePending) {
    return baseStatus;
  }

  return {
    isProfileUnavailable: baseStatus.isProfileUnavailable,
    isLoading: showSearchLoading,
    isError: searching && isError && !showSearchLoading,
    errorMessage:
      searching && isError
        ? extractApiErrorMessage(error, fallbackError)
        : null,
    refetch,
  };
}

export function useDepositCurrencySearchList(args: {
  userUuid: string;
  enabled: boolean;
  baseItems: DepositCurrencyOptionNormalized[];
  baseStatus: ListStatus;
  fallbackError: string;
}) {
  const { search, isDebouncePending, onQueryChange, onDebouncedQueryChange } =
    useCurrencySearchState();
  const searching = search.length > 0;

  const searchQuery = useApiRouterTypeWALLETGetDepositOptionsNormalized(
    args.userUuid,
    searching ? { search } : undefined,
    {
      query: {
        enabled: args.enabled && searching,
      },
    }
  );

  const items = useMemo(() => {
    if (isDebouncePending || searching) {
      // Hide stale results while typing / fetching so the spinner is clear.
      if (
        isDebouncePending ||
        searchQuery.isPending ||
        searchQuery.isFetching
      ) {
        return [];
      }
      return searchQuery.data?.data.items ?? [];
    }
    return args.baseItems;
  }, [
    isDebouncePending,
    searching,
    args.baseItems,
    searchQuery.isPending,
    searchQuery.isFetching,
    searchQuery.data?.data.items,
  ]);

  const status = buildSearchStatus({
    baseStatus: args.baseStatus,
    searching,
    isDebouncePending,
    isPending: searchQuery.isPending,
    isFetching: searchQuery.isFetching,
    isError: searchQuery.isError,
    error: searchQuery.error,
    fallbackError: args.fallbackError,
    refetch: () => {
      void searchQuery.refetch();
    },
  });

  return {
    items,
    status,
    onQueryChange,
    onDebouncedQueryChange,
  };
}

export function useWithdrawCurrencySearchList(args: {
  userUuid: string;
  enabled: boolean;
  baseItems: WithdrawCurrencyOptionNormalized[];
  baseStatus: ListStatus;
  fallbackError: string;
}) {
  const { search, isDebouncePending, onQueryChange, onDebouncedQueryChange } =
    useCurrencySearchState();
  const searching = search.length > 0;

  const searchQuery = useApiRouterTypeCRYPTOGetWithdrawOptionsNormalized(
    args.userUuid,
    searching ? { search } : undefined,
    {
      query: {
        enabled: args.enabled && searching,
      },
    }
  );

  const items = useMemo(() => {
    if (isDebouncePending || searching) {
      if (
        isDebouncePending ||
        searchQuery.isPending ||
        searchQuery.isFetching
      ) {
        return [];
      }
      return searchQuery.data?.data.items ?? [];
    }
    return args.baseItems;
  }, [
    isDebouncePending,
    searching,
    args.baseItems,
    searchQuery.isPending,
    searchQuery.isFetching,
    searchQuery.data?.data.items,
  ]);

  const status = buildSearchStatus({
    baseStatus: args.baseStatus,
    searching,
    isDebouncePending,
    isPending: searchQuery.isPending,
    isFetching: searchQuery.isFetching,
    isError: searchQuery.isError,
    error: searchQuery.error,
    fallbackError: args.fallbackError,
    refetch: () => {
      void searchQuery.refetch();
    },
  });

  return {
    items,
    status,
    onQueryChange,
    onDebouncedQueryChange,
  };
}
