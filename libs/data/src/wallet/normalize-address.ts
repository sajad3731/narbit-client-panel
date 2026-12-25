import { limitByPrecision, rialToIrt } from "@narbit/utils";
import type { apiRouterTypeWALLETGetAddressResponseSuccess } from "../generated/hooks/wallet/wallet";
import type { AddressOutputDTOV1 } from "../generated/model";
import {
  isRialCurrency,
  remapIrrCurrencyToIrt,
} from "../_common/remap-irr-currency";

export type AddressNormalized = AddressOutputDTOV1;

export interface WalletGetAddressResponseNormalized extends Omit<
  apiRouterTypeWALLETGetAddressResponseSuccess,
  "data"
> {
  data: AddressNormalized;
}

export function normalizeAddress(
  address: AddressOutputDTOV1
): AddressNormalized {
  const currency_type_meta = remapIrrCurrencyToIrt(address.currency_type_meta);

  if (address.minimum_deposit_amount == null) {
    return { ...address, currency_type_meta };
  }

  const minimum_deposit_amount = isRialCurrency(address.currency_type)
    ? rialToIrt(address.minimum_deposit_amount)
    : limitByPrecision(
        address.minimum_deposit_amount,
        address.currency_type_meta.precision
      );

  return {
    ...address,
    currency_type_meta,
    minimum_deposit_amount,
  };
}

export function normalizeWalletGetAddressResponse(
  response: apiRouterTypeWALLETGetAddressResponseSuccess
): WalletGetAddressResponseNormalized {
  return { ...response, data: normalizeAddress(response.data) };
}
