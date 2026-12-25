import { rialToIrt, type Irt } from "@narbit/utils";
import type { ledgerGetAllocationResponseSuccess } from "../generated/hooks/ledger/ledger";
import type { GetAllocationOutputDTOV1 } from "../generated/model";
import {
  normalizeAccountAllocationItem,
  type AccountAllocationItemNormalized,
} from "./normalize-account";

export interface GetAllocationNormalized extends Omit<
  GetAllocationOutputDTOV1,
  "accounts" | "total_value_irr"
> {
  accounts: AccountAllocationItemNormalized[];
  total_value_irt: Irt;
}

export interface LedgerGetAllocationResponseNormalized extends Omit<
  ledgerGetAllocationResponseSuccess,
  "data"
> {
  data: GetAllocationNormalized;
}

export function normalizeGetAllocation(
  payload: GetAllocationOutputDTOV1
): GetAllocationNormalized {
  const { total_value_irr, accounts, ...rest } = payload;
  return {
    ...rest,
    accounts: accounts.map(normalizeAccountAllocationItem),
    total_value_irt: rialToIrt(total_value_irr),
  };
}

export function normalizeGetAllocationResponse(
  response: ledgerGetAllocationResponseSuccess
): LedgerGetAllocationResponseNormalized {
  return {
    ...response,
    data: normalizeGetAllocation(response.data),
  };
}
