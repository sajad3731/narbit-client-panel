import { rialToIrt, type Irt } from "@narbit/utils";
import type {
  AccountAllocationItemOutputDTOV1,
  AccountWithCapabilitiesOutputDTOV1,
} from "../generated/model";
import {
  isRialCurrency,
  remapIrrCurrencyToIrt,
} from "../_common/remap-irr-currency";

export interface AccountWithValuationNormalized extends Omit<
  AccountWithCapabilitiesOutputDTOV1,
  "value_in_irr" | "available" | "blocked"
> {
  value_in_irt: Irt;
  available: string;
  blocked: string;
}

export interface AccountAllocationItemNormalized extends Omit<
  AccountAllocationItemOutputDTOV1,
  "value_in_irr" | "available" | "blocked"
> {
  value_in_irt: Irt;
  available: string;
  blocked: string;
}

export function normalizeAccountWithValuation(
  account: AccountWithCapabilitiesOutputDTOV1
): AccountWithValuationNormalized {
  const rialBalance = isRialCurrency(account.currency.code);
  return {
    ...account,
    currency: remapIrrCurrencyToIrt(account.currency),
    available: rialBalance ? rialToIrt(account.available) : account.available,
    blocked: rialBalance ? rialToIrt(account.blocked) : account.blocked,
    value_in_irt: rialToIrt(account.value_in_irr),
  };
}

export function normalizeAccountAllocationItem(
  item: AccountAllocationItemOutputDTOV1
): AccountAllocationItemNormalized {
  const rialBalance = isRialCurrency(item.currency.code);
  return {
    ...item,
    currency: remapIrrCurrencyToIrt(item.currency),
    available: rialBalance ? rialToIrt(item.available) : item.available,
    blocked: rialBalance ? rialToIrt(item.blocked) : item.blocked,
    value_in_irt: rialToIrt(item.value_in_irr),
  };
}
