import {
  getLedgerGetAllocationQueryOptions,
  getLedgerGetPortfolioHistoryQueryOptions,
  getLedgerListUserAccountsQueryKey,
  getLedgerListUserAccountsQueryOptions,
  getLedgerGetUserBalanceQueryOptions,
  type LedgerGetAllocationQueryError,
  type LedgerGetPortfolioHistoryQueryError,
  type LedgerListUserAccountsQueryError,
  type LedgerGetUserBalanceQueryError,
  type ledgerListUserAccountsResponseSuccess,
} from "../generated/hooks/ledger/ledger";
import type { QueryKey, UseQueryOptions } from "@tanstack/react-query";
import {
  ledgerListAllUserAccounts,
  type LedgerListAllUserAccountsParams,
} from "../ledger/list-all-user-accounts";
import type {
  AccountType,
  CurrencyType,
  LedgerGetAllocationParams,
  LedgerGetPortfolioHistoryParams,
  LedgerListUserAccountsParams,
} from "../generated/model";
import {
  normalizeListUserAccountsResponse,
  type LedgerListUserAccountsResponseNormalized,
} from "../ledger/normalize-user-accounts";
import {
  normalizeGetAllocationResponse,
  type LedgerGetAllocationResponseNormalized,
} from "../ledger/normalize-allocation";
import {
  normalizeGetPortfolioHistoryResponse,
  type LedgerGetPortfolioHistoryResponseNormalized,
} from "../ledger/normalize-portfolio-history";
import {
  normalizeGetUserBalanceResponse,
  type LedgerGetUserBalanceResponseNormalized,
} from "../ledger/normalize-balance";
import { runNormalized } from "./run-normalized";

export function useLedgerListUserAccountsNormalized(
  userUuid: string,
  params?: LedgerListUserAccountsParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getLedgerListUserAccountsQueryOptions<LedgerListUserAccountsResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getLedgerListUserAccountsQueryOptions<LedgerListUserAccountsResponseNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: { ...options?.query, select: normalizeListUserAccountsResponse },
      } as Parameters<
        typeof getLedgerListUserAccountsQueryOptions<LedgerListUserAccountsResponseNormalized>
      >[2]
    );
  return runNormalized<
    LedgerListUserAccountsResponseNormalized,
    LedgerListUserAccountsQueryError
  >(queryOptions);
}

/**
 * Every account of the user, all pages merged (see `ledgerListAllUserAccounts`).
 * Use where the list must be complete — wallet totals, a list with no paging.
 */
export function useLedgerListAllUserAccountsNormalized(
  userUuid: string,
  params?: LedgerListAllUserAccountsParams,
  options?: {
    query?: Omit<
      UseQueryOptions<
        ledgerListUserAccountsResponseSuccess,
        LedgerListUserAccountsQueryError,
        LedgerListUserAccountsResponseNormalized
      >,
      "queryKey" | "queryFn" | "select"
    > & { queryKey?: QueryKey };
    request?: RequestInit;
  }
) {
  const queryKey = options?.query?.queryKey ?? [
    ...getLedgerListUserAccountsQueryKey(userUuid, params),
    "all-pages",
  ];
  return runNormalized<
    LedgerListUserAccountsResponseNormalized,
    LedgerListUserAccountsQueryError
  >({
    enabled: !!userUuid,
    ...options?.query,
    queryKey,
    queryFn: ({ signal }: { signal: AbortSignal }) =>
      ledgerListAllUserAccounts(userUuid, params, {
        ...options?.request,
        signal,
      }),
    select: normalizeListUserAccountsResponse,
  } as { queryKey: QueryKey });
}

export function useLedgerGetAllocationNormalized(
  userUuid: string,
  params?: LedgerGetAllocationParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getLedgerGetAllocationQueryOptions<LedgerGetAllocationResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getLedgerGetAllocationQueryOptions<LedgerGetAllocationResponseNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: { ...options?.query, select: normalizeGetAllocationResponse },
      } as Parameters<
        typeof getLedgerGetAllocationQueryOptions<LedgerGetAllocationResponseNormalized>
      >[2]
    );
  return runNormalized<
    LedgerGetAllocationResponseNormalized,
    LedgerGetAllocationQueryError
  >(queryOptions);
}

export function useLedgerGetPortfolioHistoryNormalized(
  userUuid: string,
  params?: LedgerGetPortfolioHistoryParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getLedgerGetPortfolioHistoryQueryOptions<LedgerGetPortfolioHistoryResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getLedgerGetPortfolioHistoryQueryOptions<LedgerGetPortfolioHistoryResponseNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeGetPortfolioHistoryResponse,
        },
      } as Parameters<
        typeof getLedgerGetPortfolioHistoryQueryOptions<LedgerGetPortfolioHistoryResponseNormalized>
      >[2]
    );
  return runNormalized<
    LedgerGetPortfolioHistoryResponseNormalized,
    LedgerGetPortfolioHistoryQueryError
  >(queryOptions);
}

export function useLedgerGetUserBalanceNormalized(
  userUuid: string,
  currencyType: CurrencyType,
  accountType: AccountType,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getLedgerGetUserBalanceQueryOptions<LedgerGetUserBalanceResponseNormalized>
        >[3]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getLedgerGetUserBalanceQueryOptions<LedgerGetUserBalanceResponseNormalized>(
      userUuid,
      currencyType,
      accountType,
      {
        ...options,
        query: { ...options?.query, select: normalizeGetUserBalanceResponse },
      } as Parameters<
        typeof getLedgerGetUserBalanceQueryOptions<LedgerGetUserBalanceResponseNormalized>
      >[3]
    );
  return runNormalized<
    LedgerGetUserBalanceResponseNormalized,
    LedgerGetUserBalanceQueryError
  >(queryOptions);
}
