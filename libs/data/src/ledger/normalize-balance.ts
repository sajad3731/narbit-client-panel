import { rialToIrt } from "@narbit/utils";
import type { ledgerGetUserBalanceResponseSuccess } from "../generated/hooks/ledger/ledger";
import type { GetAccountBalanceOutputDTOV1 } from "../generated/model";
import {
  isRialCurrency,
  remapIrrCurrencyToIrt,
} from "../_common/remap-irr-currency";

export type GetAccountBalanceNormalized = GetAccountBalanceOutputDTOV1;

export interface LedgerGetUserBalanceResponseNormalized extends Omit<
  ledgerGetUserBalanceResponseSuccess,
  "data"
> {
  data: GetAccountBalanceNormalized;
}

export function normalizeGetAccountBalance(
  balance: GetAccountBalanceOutputDTOV1
): GetAccountBalanceNormalized {
  if (!isRialCurrency(balance.currency.code)) return balance;
  return {
    ...balance,
    currency: remapIrrCurrencyToIrt(balance.currency),
    available: rialToIrt(balance.available),
    blocked: rialToIrt(balance.blocked),
  };
}

export function normalizeGetUserBalanceResponse(
  response: ledgerGetUserBalanceResponseSuccess
): LedgerGetUserBalanceResponseNormalized {
  return {
    ...response,
    data: normalizeGetAccountBalance(response.data),
  };
}
