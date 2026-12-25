import { limitByPrecision, rialToIrt } from "@narbit/utils";
import type { apiRouterTypeWALLETGetDepositOptionsResponseSuccess } from "../generated/hooks/wallet/wallet";
import type {
  DepositCurrencyOptionOutputDTOV1,
  DepositNetworkOptionOutputDTOV1,
  DepositOptionsOutputDTOV1,
} from "../generated/model";
import {
  isRialCurrency,
  remapIrrCurrencyToIrt,
} from "../_common/remap-irr-currency";

export type DepositNetworkOptionNormalized = DepositNetworkOptionOutputDTOV1;

export interface DepositCurrencyOptionNormalized extends Omit<
  DepositCurrencyOptionOutputDTOV1,
  "networks" | "currency_type_meta"
> {
  networks: DepositNetworkOptionNormalized[];
  currency_type_meta: DepositCurrencyOptionOutputDTOV1["currency_type_meta"];
}

export interface DepositOptionsNormalized extends Omit<
  DepositOptionsOutputDTOV1,
  "items"
> {
  items: DepositCurrencyOptionNormalized[];
}

export interface WalletGetDepositOptionsResponseNormalized extends Omit<
  apiRouterTypeWALLETGetDepositOptionsResponseSuccess,
  "data"
> {
  data: DepositOptionsNormalized;
}

function normalizeDepositNetworkOption(
  network: DepositNetworkOptionOutputDTOV1,
  currencyType: DepositCurrencyOptionOutputDTOV1["currency_type"],
  precision: string
): DepositNetworkOptionNormalized {
  const minimum_deposit_amount = isRialCurrency(currencyType)
    ? rialToIrt(network.minimum_deposit_amount)
    : limitByPrecision(network.minimum_deposit_amount, precision);

  return {
    ...network,
    minimum_deposit_amount,
  };
}

export function normalizeDepositCurrencyOption(
  option: DepositCurrencyOptionOutputDTOV1
): DepositCurrencyOptionNormalized {
  const precision = option.currency_type_meta.precision;
  return {
    ...option,
    currency_type_meta: remapIrrCurrencyToIrt(option.currency_type_meta),
    networks: option.networks.map((network) =>
      normalizeDepositNetworkOption(network, option.currency_type, precision)
    ),
  };
}

export function normalizeDepositOptions(
  options: DepositOptionsOutputDTOV1
): DepositOptionsNormalized {
  return {
    ...options,
    items: options.items.map(normalizeDepositCurrencyOption),
  };
}

export function normalizeWalletGetDepositOptionsResponse(
  response: apiRouterTypeWALLETGetDepositOptionsResponseSuccess
): WalletGetDepositOptionsResponseNormalized {
  return { ...response, data: normalizeDepositOptions(response.data) };
}
