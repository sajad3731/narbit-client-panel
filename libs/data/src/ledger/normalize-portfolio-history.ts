import {
  rialToIrt,
  shamsiDateStringToTimestamp,
  type Irt,
} from "@narbit/utils";
import type { ledgerGetPortfolioHistoryResponseSuccess } from "../generated/hooks/ledger/ledger";
import type {
  GetPortfolioHistoryOutputDTOV1,
  PortfolioHistoryDataPointOutputDTOV1,
} from "../generated/model";

export interface PortfolioHistoryDataPointNormalized extends Omit<
  PortfolioHistoryDataPointOutputDTOV1,
  "total_value_irr" | "snapshot_date"
> {
  snapshot_date: number;
  total_value_irt: Irt;
}

export interface GetPortfolioHistoryNormalized extends Omit<
  GetPortfolioHistoryOutputDTOV1,
  "data_points"
> {
  data_points: PortfolioHistoryDataPointNormalized[];
}

export interface LedgerGetPortfolioHistoryResponseNormalized extends Omit<
  ledgerGetPortfolioHistoryResponseSuccess,
  "data"
> {
  data: GetPortfolioHistoryNormalized;
}

export function normalizePortfolioHistoryDataPoint(
  point: PortfolioHistoryDataPointOutputDTOV1
): PortfolioHistoryDataPointNormalized {
  const { total_value_irr, snapshot_date, ...rest } = point;
  return {
    ...rest,
    snapshot_date: shamsiDateStringToTimestamp(snapshot_date),
    total_value_irt: rialToIrt(total_value_irr),
  };
}

export function normalizeGetPortfolioHistory(
  payload: GetPortfolioHistoryOutputDTOV1
): GetPortfolioHistoryNormalized {
  return {
    ...payload,
    data_points: payload.data_points.map(normalizePortfolioHistoryDataPoint),
  };
}

export function normalizeGetPortfolioHistoryResponse(
  response: ledgerGetPortfolioHistoryResponseSuccess
): LedgerGetPortfolioHistoryResponseNormalized {
  return {
    ...response,
    data: normalizeGetPortfolioHistory(response.data),
  };
}
