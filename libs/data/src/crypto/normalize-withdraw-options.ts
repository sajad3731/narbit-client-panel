import {
  limitByPrecision,
  rialToIrt,
  rialToIrtFloor,
  type Irt,
} from "@narbit/utils";
import type { apiRouterTypeCRYPTOGetWithdrawOptionsResponseSuccess } from "../generated/hooks/crypto/crypto";
import type {
  WithdrawCurrencyOptionOutputDTOV1,
  WithdrawNetworkOptionOutputDTOV1,
  WithdrawOptionsOutputDTOV1,
} from "../generated/model";
import {
  isRialCurrency,
  remapIrrCurrencyToIrt,
} from "../_common/remap-irr-currency";

export type WithdrawNetworkOptionNormalized = WithdrawNetworkOptionOutputDTOV1;

export interface WithdrawCurrencyOptionNormalized extends Omit<
  WithdrawCurrencyOptionOutputDTOV1,
  "balance_value_in_irr" | "networks" | "currency_type_meta"
> {
  balance_value_in_irt: Irt;
  networks: WithdrawNetworkOptionNormalized[];
  currency_type_meta: WithdrawCurrencyOptionOutputDTOV1["currency_type_meta"];
}

export interface WithdrawOptionsNormalized extends Omit<
  WithdrawOptionsOutputDTOV1,
  "daily_withdraw_cap_value_in_irr" | "daily_remaining_value_in_irr" | "items"
> {
  daily_withdraw_cap_value_in_irt: Irt;
  daily_remaining_value_in_irt: Irt;
  items: WithdrawCurrencyOptionNormalized[];
}

export interface CryptoGetWithdrawOptionsResponseNormalized extends Omit<
  apiRouterTypeCRYPTOGetWithdrawOptionsResponseSuccess,
  "data"
> {
  data: WithdrawOptionsNormalized;
}

function normalizeAmount(
  value: string,
  currencyType: WithdrawCurrencyOptionOutputDTOV1["currency_type"],
  precision?: string
): string {
  if (isRialCurrency(currencyType)) return rialToIrt(value);
  return limitByPrecision(value, precision);
}

function normalizeWithdrawNetworkOption(
  network: WithdrawNetworkOptionOutputDTOV1,
  currencyType: WithdrawCurrencyOptionOutputDTOV1["currency_type"],
  precision: string
): WithdrawNetworkOptionNormalized {
  return {
    ...network,
    minimum_withdraw_amount: normalizeAmount(
      network.minimum_withdraw_amount,
      currencyType,
      precision
    ),
    withdraw_fee: normalizeAmount(
      network.withdraw_fee,
      currencyType,
      precision
    ),
  };
}

export function normalizeWithdrawCurrencyOption(
  option: WithdrawCurrencyOptionOutputDTOV1
): WithdrawCurrencyOptionNormalized {
  const { balance_value_in_irr, ...rest } = option;
  const precision = option.currency_type_meta.precision;

  return {
    ...rest,
    currency_type_meta: remapIrrCurrencyToIrt(option.currency_type_meta),
    available_balance: normalizeAmount(
      option.available_balance,
      option.currency_type,
      precision
    ),
    balance_value_in_irt: rialToIrtFloor(balance_value_in_irr),
    networks: option.networks.map((network) =>
      normalizeWithdrawNetworkOption(network, option.currency_type, precision)
    ),
  };
}

export function normalizeWithdrawOptions(
  options: WithdrawOptionsOutputDTOV1
): WithdrawOptionsNormalized {
  const {
    daily_withdraw_cap_value_in_irr,
    daily_remaining_value_in_irr,
    ...rest
  } = options;

  return {
    ...rest,
    daily_withdraw_cap_value_in_irt: rialToIrtFloor(
      daily_withdraw_cap_value_in_irr
    ),
    daily_remaining_value_in_irt: rialToIrtFloor(daily_remaining_value_in_irr),
    items: options.items.map(normalizeWithdrawCurrencyOption),
  };
}

export function normalizeCryptoGetWithdrawOptionsResponse(
  response: apiRouterTypeCRYPTOGetWithdrawOptionsResponseSuccess
): CryptoGetWithdrawOptionsResponseNormalized {
  return { ...response, data: normalizeWithdrawOptions(response.data) };
}
