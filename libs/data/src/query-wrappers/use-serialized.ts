import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import {
  apiRouterTypeCRYPTORequestWithdraw,
  type ApiRouterTypeCRYPTORequestWithdrawMutationError,
  type apiRouterTypeCRYPTORequestWithdrawResponseSuccess,
} from "../generated/hooks/crypto/crypto";
import {
  apiRouterTypeFIATCreateManualDeposit,
  apiRouterTypeFIATRequestInstantWithdraw,
  type ApiRouterTypeFIATCreateManualDepositMutationError,
  type ApiRouterTypeFIATRequestInstantWithdrawMutationError,
  type apiRouterTypeFIATCreateManualDepositResponseSuccess,
  type apiRouterTypeFIATRequestInstantWithdrawResponseSuccess,
} from "../generated/hooks/fiat/fiat";
import {
  serializeRequestWithdrawBody,
  type RequestWithdrawInput,
} from "../crypto/serialize-request-withdraw";
import {
  serializeCreateManualDepositBody,
  type CreateManualDepositInputIrt,
} from "../fiat/serialize-create-deposit";
import {
  serializeRequestInstantWithdrawBody,
  type RequestInstantWithdrawInputIrt,
} from "../fiat/serialize-request-withdraw";

interface ManualDepositVariables {
  userUuid: string;
  data: CreateManualDepositInputIrt;
}

interface RequestInstantWithdrawVariables {
  userUuid: string;
  data: RequestInstantWithdrawInputIrt;
}

interface RequestCryptoWithdrawVariables {
  userUuid: string;
  data: RequestWithdrawInput;
}

export function useApiRouterTypeFIATCreateManualDepositSerialized<
  TContext = unknown,
>(options?: {
  mutation?: Omit<
    UseMutationOptions<
      apiRouterTypeFIATCreateManualDepositResponseSuccess,
      ApiRouterTypeFIATCreateManualDepositMutationError,
      ManualDepositVariables,
      TContext
    >,
    "mutationFn"
  >;
}) {
  return useMutation<
    apiRouterTypeFIATCreateManualDepositResponseSuccess,
    ApiRouterTypeFIATCreateManualDepositMutationError,
    ManualDepositVariables,
    TContext
  >({
    ...options?.mutation,
    mutationFn: ({ userUuid, data }) =>
      apiRouterTypeFIATCreateManualDeposit(
        userUuid,
        serializeCreateManualDepositBody(data)
      ),
  });
}

export function useApiRouterTypeFIATRequestInstantWithdrawSerialized<
  TContext = unknown,
>(options?: {
  mutation?: Omit<
    UseMutationOptions<
      apiRouterTypeFIATRequestInstantWithdrawResponseSuccess,
      ApiRouterTypeFIATRequestInstantWithdrawMutationError,
      RequestInstantWithdrawVariables,
      TContext
    >,
    "mutationFn"
  >;
}) {
  return useMutation<
    apiRouterTypeFIATRequestInstantWithdrawResponseSuccess,
    ApiRouterTypeFIATRequestInstantWithdrawMutationError,
    RequestInstantWithdrawVariables,
    TContext
  >({
    ...options?.mutation,
    mutationFn: ({ userUuid, data }) =>
      apiRouterTypeFIATRequestInstantWithdraw(
        userUuid,
        serializeRequestInstantWithdrawBody(data)
      ),
  });
}

export function useApiRouterTypeCRYPTORequestWithdrawSerialized<
  TContext = unknown,
>(options?: {
  mutation?: Omit<
    UseMutationOptions<
      apiRouterTypeCRYPTORequestWithdrawResponseSuccess,
      ApiRouterTypeCRYPTORequestWithdrawMutationError,
      RequestCryptoWithdrawVariables,
      TContext
    >,
    "mutationFn"
  >;
  request?: RequestInit;
}) {
  return useMutation<
    apiRouterTypeCRYPTORequestWithdrawResponseSuccess,
    ApiRouterTypeCRYPTORequestWithdrawMutationError,
    RequestCryptoWithdrawVariables,
    TContext
  >({
    ...options?.mutation,
    mutationFn: ({ userUuid, data }) =>
      apiRouterTypeCRYPTORequestWithdraw(
        userUuid,
        serializeRequestWithdrawBody(data),
        options?.request
      ),
  });
}
