import { rialToIrt, type Irt } from "@narbit/utils";
import type { apiRouterTypeFIATGetUserLimitationsResponseSuccess } from "../generated/hooks/fiat/fiat";
import type { UserLimitationsOutputDTOV1 } from "../generated/model";

const LIMIT_FIELDS = [
  "fiat_withdraw_total_amount_24h_irr",
  "fiat_deposit_total_amount_24h_irr",
  "crypto_withdraw_total_amount_24h_irr",
  "crypto_deposit_total_amount_24h_irr",
  "fiat_maximum_deposit_amount_24h_irr",
  "fiat_maximum_withdraw_amount_24h_irr",
  "fiat_maximum_automatic_withdraw_amount_24h_irr",
  "crypto_maximum_deposit_amount_24h_irr",
  "crypto_maximum_withdraw_amount_24h_irr",
  "crypto_maximum_automatic_withdraw_amount_24h_irr",
] as const;

type LimitField = (typeof LIMIT_FIELDS)[number];
type LimitFieldIrt = LimitField extends `${infer Prefix}_irr`
  ? `${Prefix}_irt`
  : never;

export type UserLimitationsNormalized = Omit<
  UserLimitationsOutputDTOV1,
  LimitField
> & {
  [K in LimitFieldIrt]: Irt;
};

export interface FiatGetUserLimitationsResponseNormalized extends Omit<
  apiRouterTypeFIATGetUserLimitationsResponseSuccess,
  "data"
> {
  data: UserLimitationsNormalized;
}

export function normalizeUserLimitations(
  payload: UserLimitationsOutputDTOV1
): UserLimitationsNormalized {
  const result: Record<string, unknown> = { ...payload };
  for (const irrKey of LIMIT_FIELDS) {
    const value = payload[irrKey];
    const irtKey = irrKey.replace(/_irr$/, "_irt");
    result[irtKey] = rialToIrt(value);
    delete result[irrKey];
  }
  return result as UserLimitationsNormalized;
}

export function normalizeUserLimitationsResponse(
  response: apiRouterTypeFIATGetUserLimitationsResponseSuccess
): FiatGetUserLimitationsResponseNormalized {
  return { ...response, data: normalizeUserLimitations(response.data) };
}
