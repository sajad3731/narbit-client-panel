import {
  getApiRouterTypeFIATGetFiatDepositDetailQueryOptions,
  getApiRouterTypeFIATGetFiatWithdrawDetailQueryOptions,
  getApiRouterTypeFIATGetUserLimitationsQueryOptions,
  getApiRouterTypeFIATSearchFiatDepositsQueryOptions,
  getApiRouterTypeFIATSearchFiatWithdrawsQueryOptions,
  getApiRouterTypeFIATGetKycLimitationConfigsPublicQueryOptions,
  type ApiRouterTypeFIATGetFiatDepositDetailQueryError,
  type ApiRouterTypeFIATGetFiatWithdrawDetailQueryError,
  type ApiRouterTypeFIATGetUserLimitationsQueryError,
  type ApiRouterTypeFIATSearchFiatDepositsQueryError,
  type ApiRouterTypeFIATSearchFiatWithdrawsQueryError,
  type ApiRouterTypeFIATGetKycLimitationConfigsPublicQueryError,
} from "../generated/hooks/fiat/fiat";
import type {
  ApiRouterTypeFIATSearchFiatDepositsParams,
  ApiRouterTypeFIATSearchFiatWithdrawsParams,
} from "../generated/model";
import {
  normalizeFiatDepositDetailResponse,
  normalizeFiatSearchDepositsResponse,
  type FiatGetDepositDetailResponseNormalized,
  type FiatSearchFiatDepositsResponseNormalized,
} from "../fiat/normalize-deposit";
import {
  normalizeFiatWithdrawDetailResponse,
  normalizeFiatSearchWithdrawsResponse,
  type FiatGetWithdrawDetailResponseNormalized,
  type FiatSearchFiatWithdrawsResponseNormalized,
} from "../fiat/normalize-withdraw";
import {
  normalizeUserLimitationsResponse,
  type FiatGetUserLimitationsResponseNormalized,
} from "../fiat/normalize-limitations";
import {
  normalizeKycPublicLimitationsResponse,
  type KycPublicLimitationsResponseNormalized,
} from "../kyc/normalize-public-limitations";
import { runNormalized } from "./run-normalized";

export function useApiRouterTypeFIATGetFiatDepositDetailNormalized(
  userUuid: string,
  fiatDepositUuid: string,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeFIATGetFiatDepositDetailQueryOptions<FiatGetDepositDetailResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getApiRouterTypeFIATGetFiatDepositDetailQueryOptions<FiatGetDepositDetailResponseNormalized>(
      userUuid,
      fiatDepositUuid,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeFiatDepositDetailResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeFIATGetFiatDepositDetailQueryOptions<FiatGetDepositDetailResponseNormalized>
      >[2]
    );
  return runNormalized<
    FiatGetDepositDetailResponseNormalized,
    ApiRouterTypeFIATGetFiatDepositDetailQueryError
  >(queryOptions);
}

export function useApiRouterTypeFIATGetFiatWithdrawDetailNormalized(
  userUuid: string,
  fiatWithdrawUuid: string,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeFIATGetFiatWithdrawDetailQueryOptions<FiatGetWithdrawDetailResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getApiRouterTypeFIATGetFiatWithdrawDetailQueryOptions<FiatGetWithdrawDetailResponseNormalized>(
      userUuid,
      fiatWithdrawUuid,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeFiatWithdrawDetailResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeFIATGetFiatWithdrawDetailQueryOptions<FiatGetWithdrawDetailResponseNormalized>
      >[2]
    );
  return runNormalized<
    FiatGetWithdrawDetailResponseNormalized,
    ApiRouterTypeFIATGetFiatWithdrawDetailQueryError
  >(queryOptions);
}

export function useApiRouterTypeFIATSearchFiatDepositsNormalized(
  userUuid: string,
  params?: ApiRouterTypeFIATSearchFiatDepositsParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeFIATSearchFiatDepositsQueryOptions<FiatSearchFiatDepositsResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getApiRouterTypeFIATSearchFiatDepositsQueryOptions<FiatSearchFiatDepositsResponseNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeFiatSearchDepositsResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeFIATSearchFiatDepositsQueryOptions<FiatSearchFiatDepositsResponseNormalized>
      >[2]
    );
  return runNormalized<
    FiatSearchFiatDepositsResponseNormalized,
    ApiRouterTypeFIATSearchFiatDepositsQueryError
  >(queryOptions);
}

export function useApiRouterTypeFIATSearchFiatWithdrawsNormalized(
  userUuid: string,
  params?: ApiRouterTypeFIATSearchFiatWithdrawsParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeFIATSearchFiatWithdrawsQueryOptions<FiatSearchFiatWithdrawsResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getApiRouterTypeFIATSearchFiatWithdrawsQueryOptions<FiatSearchFiatWithdrawsResponseNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeFiatSearchWithdrawsResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeFIATSearchFiatWithdrawsQueryOptions<FiatSearchFiatWithdrawsResponseNormalized>
      >[2]
    );
  return runNormalized<
    FiatSearchFiatWithdrawsResponseNormalized,
    ApiRouterTypeFIATSearchFiatWithdrawsQueryError
  >(queryOptions);
}

export function useApiRouterTypeFIATGetUserLimitationsNormalized(
  userUuid: string,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeFIATGetUserLimitationsQueryOptions<FiatGetUserLimitationsResponseNormalized>
        >[1]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getApiRouterTypeFIATGetUserLimitationsQueryOptions<FiatGetUserLimitationsResponseNormalized>(
      userUuid,
      {
        ...options,
        query: { ...options?.query, select: normalizeUserLimitationsResponse },
      } as Parameters<
        typeof getApiRouterTypeFIATGetUserLimitationsQueryOptions<FiatGetUserLimitationsResponseNormalized>
      >[1]
    );
  return runNormalized<
    FiatGetUserLimitationsResponseNormalized,
    ApiRouterTypeFIATGetUserLimitationsQueryError
  >(queryOptions);
}

export function useApiRouterTypeFIATGetKycLimitationConfigsPublicNormalized(options?: {
  query?: Omit<
    NonNullable<
      Parameters<
        typeof getApiRouterTypeFIATGetKycLimitationConfigsPublicQueryOptions<KycPublicLimitationsResponseNormalized>
      >[0]
    >["query"],
    "select"
  >;
  request?: RequestInit;
}) {
  const queryOptions =
    getApiRouterTypeFIATGetKycLimitationConfigsPublicQueryOptions<KycPublicLimitationsResponseNormalized>(
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeKycPublicLimitationsResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeFIATGetKycLimitationConfigsPublicQueryOptions<KycPublicLimitationsResponseNormalized>
      >[0]
    );
  return runNormalized<
    KycPublicLimitationsResponseNormalized,
    ApiRouterTypeFIATGetKycLimitationConfigsPublicQueryError
  >(queryOptions);
}
