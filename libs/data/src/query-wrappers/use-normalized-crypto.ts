import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import {
  apiRouterTypeCRYPTOCancelWithdraw,
  apiRouterTypeCRYPTOConfirmWithdraw,
  getApiRouterTypeCRYPTOGetDepositDetailQueryOptions,
  getApiRouterTypeCRYPTOGetWithdrawDetailQueryOptions,
  getApiRouterTypeCRYPTOGetWithdrawOptionsQueryOptions,
  getApiRouterTypeCRYPTOSearchCryptoDepositsQueryOptions,
  getApiRouterTypeCRYPTOSearchCryptoWithdrawsQueryOptions,
  type ApiRouterTypeCRYPTOCancelWithdrawMutationError,
  type ApiRouterTypeCRYPTOConfirmWithdrawMutationError,
  type ApiRouterTypeCRYPTOGetDepositDetailQueryError,
  type ApiRouterTypeCRYPTOGetWithdrawDetailQueryError,
  type ApiRouterTypeCRYPTOGetWithdrawOptionsQueryError,
  type ApiRouterTypeCRYPTOSearchCryptoDepositsQueryError,
  type ApiRouterTypeCRYPTOSearchCryptoWithdrawsQueryError,
} from "../generated/hooks/crypto/crypto";
import type {
  ApiRouterTypeCRYPTOGetWithdrawOptionsParams,
  ApiRouterTypeCRYPTOSearchCryptoDepositsParams,
  ApiRouterTypeCRYPTOSearchCryptoWithdrawsParams,
  ConfirmWithdrawRestInputDTOV1,
} from "../generated/model";
import {
  normalizeCryptoGetDepositDetailResponse,
  normalizeCryptoSearchCryptoDepositsResponse,
  type CryptoGetDepositDetailResponseNormalized,
  type CryptoSearchCryptoDepositsResponseNormalized,
} from "../crypto/normalize-deposit";
import {
  normalizeCryptoCancelWithdrawResponse,
  normalizeCryptoConfirmWithdrawResponse,
  normalizeCryptoGetWithdrawDetailResponse,
  normalizeCryptoSearchCryptoWithdrawsResponse,
  type CryptoCancelWithdrawResponseNormalized,
  type CryptoConfirmWithdrawResponseNormalized,
  type CryptoGetWithdrawDetailResponseNormalized,
  type CryptoSearchCryptoWithdrawsResponseNormalized,
} from "../crypto/normalize-withdraw";
import {
  normalizeCryptoGetWithdrawOptionsResponse,
  type CryptoGetWithdrawOptionsResponseNormalized,
} from "../crypto/normalize-withdraw-options";
import { runNormalized } from "./run-normalized";

export function useApiRouterTypeCRYPTOGetWithdrawOptionsNormalized(
  userUuid: string,
  params?: ApiRouterTypeCRYPTOGetWithdrawOptionsParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeCRYPTOGetWithdrawOptionsQueryOptions<CryptoGetWithdrawOptionsResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getApiRouterTypeCRYPTOGetWithdrawOptionsQueryOptions<CryptoGetWithdrawOptionsResponseNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeCryptoGetWithdrawOptionsResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeCRYPTOGetWithdrawOptionsQueryOptions<CryptoGetWithdrawOptionsResponseNormalized>
      >[2]
    );
  return runNormalized<
    CryptoGetWithdrawOptionsResponseNormalized,
    ApiRouterTypeCRYPTOGetWithdrawOptionsQueryError
  >(queryOptions);
}

export function useApiRouterTypeCRYPTOSearchCryptoWithdrawsNormalized(
  userUuid: string,
  params?: ApiRouterTypeCRYPTOSearchCryptoWithdrawsParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeCRYPTOSearchCryptoWithdrawsQueryOptions<CryptoSearchCryptoWithdrawsResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getApiRouterTypeCRYPTOSearchCryptoWithdrawsQueryOptions<CryptoSearchCryptoWithdrawsResponseNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeCryptoSearchCryptoWithdrawsResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeCRYPTOSearchCryptoWithdrawsQueryOptions<CryptoSearchCryptoWithdrawsResponseNormalized>
      >[2]
    );
  return runNormalized<
    CryptoSearchCryptoWithdrawsResponseNormalized,
    ApiRouterTypeCRYPTOSearchCryptoWithdrawsQueryError
  >(queryOptions);
}

export function useApiRouterTypeCRYPTOGetWithdrawDetailNormalized(
  userUuid: string,
  cryptoWithdrawUuid: string,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeCRYPTOGetWithdrawDetailQueryOptions<CryptoGetWithdrawDetailResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getApiRouterTypeCRYPTOGetWithdrawDetailQueryOptions<CryptoGetWithdrawDetailResponseNormalized>(
      userUuid,
      cryptoWithdrawUuid,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeCryptoGetWithdrawDetailResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeCRYPTOGetWithdrawDetailQueryOptions<CryptoGetWithdrawDetailResponseNormalized>
      >[2]
    );
  return runNormalized<
    CryptoGetWithdrawDetailResponseNormalized,
    ApiRouterTypeCRYPTOGetWithdrawDetailQueryError
  >(queryOptions);
}

export function useApiRouterTypeCRYPTOSearchCryptoDepositsNormalized(
  userUuid: string,
  params?: ApiRouterTypeCRYPTOSearchCryptoDepositsParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeCRYPTOSearchCryptoDepositsQueryOptions<CryptoSearchCryptoDepositsResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getApiRouterTypeCRYPTOSearchCryptoDepositsQueryOptions<CryptoSearchCryptoDepositsResponseNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeCryptoSearchCryptoDepositsResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeCRYPTOSearchCryptoDepositsQueryOptions<CryptoSearchCryptoDepositsResponseNormalized>
      >[2]
    );
  return runNormalized<
    CryptoSearchCryptoDepositsResponseNormalized,
    ApiRouterTypeCRYPTOSearchCryptoDepositsQueryError
  >(queryOptions);
}

export function useApiRouterTypeCRYPTOGetDepositDetailNormalized(
  userUuid: string,
  cryptoDepositUuid: string,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeCRYPTOGetDepositDetailQueryOptions<CryptoGetDepositDetailResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getApiRouterTypeCRYPTOGetDepositDetailQueryOptions<CryptoGetDepositDetailResponseNormalized>(
      userUuid,
      cryptoDepositUuid,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeCryptoGetDepositDetailResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeCRYPTOGetDepositDetailQueryOptions<CryptoGetDepositDetailResponseNormalized>
      >[2]
    );
  return runNormalized<
    CryptoGetDepositDetailResponseNormalized,
    ApiRouterTypeCRYPTOGetDepositDetailQueryError
  >(queryOptions);
}

interface CancelWithdrawVariables {
  userUuid: string;
  cryptoWithdrawUuid: string;
}

export function useApiRouterTypeCRYPTOCancelWithdrawNormalized<
  TContext = unknown,
>(options?: {
  mutation?: Omit<
    UseMutationOptions<
      CryptoCancelWithdrawResponseNormalized,
      ApiRouterTypeCRYPTOCancelWithdrawMutationError,
      CancelWithdrawVariables,
      TContext
    >,
    "mutationFn"
  >;
  request?: RequestInit;
}) {
  return useMutation<
    CryptoCancelWithdrawResponseNormalized,
    ApiRouterTypeCRYPTOCancelWithdrawMutationError,
    CancelWithdrawVariables,
    TContext
  >({
    ...options?.mutation,
    mutationFn: async ({ userUuid, cryptoWithdrawUuid }) =>
      normalizeCryptoCancelWithdrawResponse(
        await apiRouterTypeCRYPTOCancelWithdraw(
          userUuid,
          cryptoWithdrawUuid,
          options?.request
        )
      ),
  });
}

interface ConfirmWithdrawVariables {
  userUuid: string;
  data: ConfirmWithdrawRestInputDTOV1;
}

export function useApiRouterTypeCRYPTOConfirmWithdrawNormalized<
  TContext = unknown,
>(options?: {
  mutation?: Omit<
    UseMutationOptions<
      CryptoConfirmWithdrawResponseNormalized,
      ApiRouterTypeCRYPTOConfirmWithdrawMutationError,
      ConfirmWithdrawVariables,
      TContext
    >,
    "mutationFn"
  >;
  request?: RequestInit;
}) {
  return useMutation<
    CryptoConfirmWithdrawResponseNormalized,
    ApiRouterTypeCRYPTOConfirmWithdrawMutationError,
    ConfirmWithdrawVariables,
    TContext
  >({
    ...options?.mutation,
    mutationFn: async ({ userUuid, data }) =>
      normalizeCryptoConfirmWithdrawResponse(
        await apiRouterTypeCRYPTOConfirmWithdraw(
          userUuid,
          data,
          options?.request
        )
      ),
  });
}
