import { rialToIrt, type Irt } from "@narbit/utils";
import type { apiRouterTypeFIATGetKycLimitationConfigsPublicResponseSuccess } from "../generated/hooks/fiat/fiat";
import type { ActiveKycLimitationConfigPublicOutputDTOV1 } from "../generated/model";

const IRR_FIELDS = [
  "fiat_maximum_deposit_amount_24h_irr",
  "fiat_maximum_withdraw_amount_24h_irr",
  "fiat_maximum_automatic_withdraw_amount_24h_irr",
  "crypto_maximum_deposit_amount_24h_irr",
  "crypto_maximum_withdraw_amount_24h_irr",
  "crypto_maximum_automatic_withdraw_amount_24h_irr",
] as const;

type IrrField = (typeof IRR_FIELDS)[number];
type IrtField = IrrField extends `${infer P}_irr` ? `${P}_irt` : never;

export type ActiveKycLimitationConfigPublicNormalized = Omit<
  ActiveKycLimitationConfigPublicOutputDTOV1,
  IrrField
> & {
  [K in IrtField]: Irt;
};

export interface KycPublicLimitationsResponseNormalized extends Omit<
  apiRouterTypeFIATGetKycLimitationConfigsPublicResponseSuccess,
  "data"
> {
  data: Record<string, ActiveKycLimitationConfigPublicNormalized>;
}

export function normalizeActiveKycLimitationConfig(
  config: ActiveKycLimitationConfigPublicOutputDTOV1
): ActiveKycLimitationConfigPublicNormalized {
  const result: Record<string, unknown> = { ...config };
  for (const irr of IRR_FIELDS) {
    result[irr.replace(/_irr$/, "_irt")] = rialToIrt(config[irr]);
    delete result[irr];
  }
  return result as ActiveKycLimitationConfigPublicNormalized;
}

export function normalizeKycPublicLimitationsResponse(
  response: apiRouterTypeFIATGetKycLimitationConfigsPublicResponseSuccess
): KycPublicLimitationsResponseNormalized {
  const normalized: Record<string, ActiveKycLimitationConfigPublicNormalized> =
    {};
  for (const [level, config] of Object.entries(response.data)) {
    normalized[level] = normalizeActiveKycLimitationConfig(config);
  }
  return { ...response, data: normalized };
}
