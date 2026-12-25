import {
  limitByPrecision,
  rialToIrt,
  rialToIrtFloor,
  type Irt,
} from "@narbit/utils";
import type {
  apiRouterTypeCRYPTOCancelWithdrawResponseSuccess,
  apiRouterTypeCRYPTOConfirmWithdrawResponseSuccess,
  apiRouterTypeCRYPTOGetWithdrawDetailResponseSuccess,
  apiRouterTypeCRYPTOSearchCryptoWithdrawsResponseSuccess,
} from "../generated/hooks/crypto/crypto";
import type {
  SearchWithdrawsOutputDTOV1,
  WithdrawDetailOutputDTOV1,
  WithdrawOutputDTOV1,
} from "../generated/model";
import { isRialCurrency } from "../_common/remap-irr-currency";

export type CryptoWithdrawNormalized = WithdrawOutputDTOV1;

export interface CryptoWithdrawDetailNormalized extends Omit<
  WithdrawDetailOutputDTOV1,
  "value_in_irr"
> {
  value_in_irt: Irt;
}

export interface SearchCryptoWithdrawsNormalized extends Omit<
  SearchWithdrawsOutputDTOV1,
  "items"
> {
  items: CryptoWithdrawNormalized[];
}

export interface CryptoGetWithdrawDetailResponseNormalized extends Omit<
  apiRouterTypeCRYPTOGetWithdrawDetailResponseSuccess,
  "data"
> {
  data: CryptoWithdrawDetailNormalized;
}

export interface CryptoSearchCryptoWithdrawsResponseNormalized extends Omit<
  apiRouterTypeCRYPTOSearchCryptoWithdrawsResponseSuccess,
  "data"
> {
  data: SearchCryptoWithdrawsNormalized;
}

export interface CryptoCancelWithdrawResponseNormalized extends Omit<
  apiRouterTypeCRYPTOCancelWithdrawResponseSuccess,
  "data"
> {
  data: CryptoWithdrawNormalized;
}

export interface CryptoConfirmWithdrawResponseNormalized extends Omit<
  apiRouterTypeCRYPTOConfirmWithdrawResponseSuccess,
  "data"
> {
  data: CryptoWithdrawNormalized;
}

function normalizeWithdrawAmounts<
  T extends Pick<
    WithdrawOutputDTOV1,
    "currency_type" | "amount" | "network_estimated_fee" | "final_amount"
  >,
>(withdraw: T): T {
  const normalize = (value: string) =>
    isRialCurrency(withdraw.currency_type)
      ? rialToIrt(value)
      : limitByPrecision(value);

  return {
    ...withdraw,
    amount: normalize(withdraw.amount),
    network_estimated_fee: normalize(withdraw.network_estimated_fee),
    final_amount: normalize(withdraw.final_amount),
  };
}

export function normalizeCryptoWithdraw(
  withdraw: WithdrawOutputDTOV1
): CryptoWithdrawNormalized {
  return normalizeWithdrawAmounts(withdraw);
}

export function normalizeCryptoWithdrawDetail(
  withdraw: WithdrawDetailOutputDTOV1
): CryptoWithdrawDetailNormalized {
  const { value_in_irr, ...rest } = withdraw;
  return {
    ...normalizeWithdrawAmounts(rest),
    value_in_irt: rialToIrtFloor(value_in_irr),
  };
}

export function normalizeCryptoGetWithdrawDetailResponse(
  response: apiRouterTypeCRYPTOGetWithdrawDetailResponseSuccess
): CryptoGetWithdrawDetailResponseNormalized {
  return { ...response, data: normalizeCryptoWithdrawDetail(response.data) };
}

export function normalizeCryptoSearchCryptoWithdrawsResponse(
  response: apiRouterTypeCRYPTOSearchCryptoWithdrawsResponseSuccess
): CryptoSearchCryptoWithdrawsResponseNormalized {
  return {
    ...response,
    data: {
      ...response.data,
      items: response.data.items.map(normalizeCryptoWithdraw),
    },
  };
}

export function normalizeCryptoCancelWithdrawResponse(
  response: apiRouterTypeCRYPTOCancelWithdrawResponseSuccess
): CryptoCancelWithdrawResponseNormalized {
  return { ...response, data: normalizeCryptoWithdraw(response.data) };
}

export function normalizeCryptoConfirmWithdrawResponse(
  response: apiRouterTypeCRYPTOConfirmWithdrawResponseSuccess
): CryptoConfirmWithdrawResponseNormalized {
  return { ...response, data: normalizeCryptoWithdraw(response.data) };
}
