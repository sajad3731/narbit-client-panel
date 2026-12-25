import {
  limitByPrecision,
  rialToIrt,
  rialToIrtFloor,
  type Irt,
} from "@narbit/utils";
import type {
  apiRouterTypeCRYPTOGetDepositDetailResponseSuccess,
  apiRouterTypeCRYPTOSearchCryptoDepositsResponseSuccess,
} from "../generated/hooks/crypto/crypto";
import type {
  DepositDetailOutputDTOV1,
  DepositOutputDTOV1,
  SearchDepositsOutputDTOV1,
} from "../generated/model";
import { isRialCurrency } from "../_common/remap-irr-currency";

export interface CryptoDepositNormalized extends Omit<
  DepositOutputDTOV1,
  "value_in_irr"
> {
  value_in_irt: Irt;
}

export interface CryptoDepositDetailNormalized extends Omit<
  DepositDetailOutputDTOV1,
  "value_in_irr"
> {
  value_in_irt: Irt;
}

export interface SearchCryptoDepositsNormalized extends Omit<
  SearchDepositsOutputDTOV1,
  "items"
> {
  items: CryptoDepositNormalized[];
}

export interface CryptoSearchCryptoDepositsResponseNormalized extends Omit<
  apiRouterTypeCRYPTOSearchCryptoDepositsResponseSuccess,
  "data"
> {
  data: SearchCryptoDepositsNormalized;
}

export interface CryptoGetDepositDetailResponseNormalized extends Omit<
  apiRouterTypeCRYPTOGetDepositDetailResponseSuccess,
  "data"
> {
  data: CryptoDepositDetailNormalized;
}

function normalizeDepositAmount(
  currencyType: DepositOutputDTOV1["currency_type"],
  amount: string
) {
  return isRialCurrency(currencyType)
    ? rialToIrt(amount)
    : limitByPrecision(amount);
}

export function normalizeCryptoDeposit(
  deposit: DepositOutputDTOV1
): CryptoDepositNormalized {
  const { value_in_irr, ...rest } = deposit;
  return {
    ...rest,
    amount: normalizeDepositAmount(deposit.currency_type, deposit.amount),
    value_in_irt: rialToIrtFloor(value_in_irr),
  };
}

export function normalizeCryptoDepositDetail(
  deposit: DepositDetailOutputDTOV1
): CryptoDepositDetailNormalized {
  const { value_in_irr, ...rest } = deposit;
  return {
    ...rest,
    amount: normalizeDepositAmount(deposit.currency_type, deposit.amount),
    value_in_irt: rialToIrtFloor(value_in_irr),
  };
}

export function normalizeCryptoSearchCryptoDepositsResponse(
  response: apiRouterTypeCRYPTOSearchCryptoDepositsResponseSuccess
): CryptoSearchCryptoDepositsResponseNormalized {
  return {
    ...response,
    data: {
      ...response.data,
      items: response.data.items.map(normalizeCryptoDeposit),
    },
  };
}

export function normalizeCryptoGetDepositDetailResponse(
  response: apiRouterTypeCRYPTOGetDepositDetailResponseSuccess
): CryptoGetDepositDetailResponseNormalized {
  return { ...response, data: normalizeCryptoDepositDetail(response.data) };
}
