import type { ledgerListUserAccountsResponseSuccess } from "../generated/hooks/ledger/ledger";
import type { ListUserAccountsWithCapabilitiesOutputDTOV1 } from "../generated/model";
import {
  normalizeAccountWithValuation,
  type AccountWithValuationNormalized,
} from "./normalize-account";

export interface ListUserAccountsNormalized extends Omit<
  ListUserAccountsWithCapabilitiesOutputDTOV1,
  "accounts"
> {
  accounts: AccountWithValuationNormalized[];
}

export interface LedgerListUserAccountsResponseNormalized extends Omit<
  ledgerListUserAccountsResponseSuccess,
  "data"
> {
  data: ListUserAccountsNormalized;
}

export function normalizeListUserAccounts(
  payload: ListUserAccountsWithCapabilitiesOutputDTOV1
): ListUserAccountsNormalized {
  return {
    ...payload,
    accounts: payload.accounts.map(normalizeAccountWithValuation),
  };
}

export function normalizeListUserAccountsResponse(
  response: ledgerListUserAccountsResponseSuccess
): LedgerListUserAccountsResponseNormalized {
  return {
    ...response,
    data: normalizeListUserAccounts(response.data),
  };
}
