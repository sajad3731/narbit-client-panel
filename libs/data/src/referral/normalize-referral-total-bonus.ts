import { rialToIrt, type Irt } from "@narbit/utils";
import type { reportGetReferralTotalBonusResponseSuccess } from "../generated/hooks/report/report";
import type { GetReportReferralTotalBonusOutputDTOV1 } from "../generated/model/get-report-referral-total-bonus-output-dto-v1";

/**
 * Lifetime referral bonus (report layer). `total_bonus` is the sum earned
 * across all codes, in Rial on the wire, converted to Toman here. The field
 * name carries no unit, so it keeps its wire spelling.
 */
export interface ReferralTotalBonusNormalized extends Omit<
  GetReportReferralTotalBonusOutputDTOV1,
  "total_bonus"
> {
  total_bonus: Irt;
}

export function normalizeReferralTotalBonus(
  payload: GetReportReferralTotalBonusOutputDTOV1
): ReferralTotalBonusNormalized {
  return { ...payload, total_bonus: rialToIrt(payload.total_bonus) };
}

export interface ReportGetReferralTotalBonusResponseNormalized extends Omit<
  reportGetReferralTotalBonusResponseSuccess,
  "data"
> {
  data: ReferralTotalBonusNormalized;
}

export function normalizeReportGetReferralTotalBonusResponse(
  response: reportGetReferralTotalBonusResponseSuccess
): ReportGetReferralTotalBonusResponseNormalized {
  return { ...response, data: normalizeReferralTotalBonus(response.data) };
}
