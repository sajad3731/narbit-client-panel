import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import {
  apiRouterTypeWALLETGetAddress,
  getApiRouterTypeWALLETGetDepositOptionsQueryOptions,
  type ApiRouterTypeWALLETGetAddressMutationError,
  type ApiRouterTypeWALLETGetDepositOptionsQueryError,
} from "../generated/hooks/wallet/wallet";
import type {
  ApiRouterTypeWALLETGetDepositOptionsParams,
  GetAddressRestInputDTOV1,
} from "../generated/model";
import {
  normalizeWalletGetAddressResponse,
  type WalletGetAddressResponseNormalized,
} from "../wallet/normalize-address";
import {
  normalizeWalletGetDepositOptionsResponse,
  type WalletGetDepositOptionsResponseNormalized,
} from "../wallet/normalize-deposit-options";
import { runNormalized } from "./run-normalized";

export function useApiRouterTypeWALLETGetDepositOptionsNormalized(
  userUuid: string,
  params?: ApiRouterTypeWALLETGetDepositOptionsParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeWALLETGetDepositOptionsQueryOptions<WalletGetDepositOptionsResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getApiRouterTypeWALLETGetDepositOptionsQueryOptions<WalletGetDepositOptionsResponseNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeWalletGetDepositOptionsResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeWALLETGetDepositOptionsQueryOptions<WalletGetDepositOptionsResponseNormalized>
      >[2]
    );
  return runNormalized<
    WalletGetDepositOptionsResponseNormalized,
    ApiRouterTypeWALLETGetDepositOptionsQueryError
  >(queryOptions);
}

interface GetAddressVariables {
  userUuid: string;
  data: GetAddressRestInputDTOV1;
}

export function useApiRouterTypeWALLETGetAddressNormalized<
  TContext = unknown,
>(options?: {
  mutation?: Omit<
    UseMutationOptions<
      WalletGetAddressResponseNormalized,
      ApiRouterTypeWALLETGetAddressMutationError,
      GetAddressVariables,
      TContext
    >,
    "mutationFn"
  >;
  request?: RequestInit;
}) {
  return useMutation<
    WalletGetAddressResponseNormalized,
    ApiRouterTypeWALLETGetAddressMutationError,
    GetAddressVariables,
    TContext
  >({
    ...options?.mutation,
    mutationFn: async ({ userUuid, data }) =>
      normalizeWalletGetAddressResponse(
        await apiRouterTypeWALLETGetAddress(userUuid, data, options?.request)
      ),
  });
}
