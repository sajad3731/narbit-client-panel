import { rialToIrt, type Irt } from "@narbit/utils";
import type { PortfolioStatsOutputDTOV1 } from "../generated/model";
import type { ledgerGetPortfolioStatsResponseSuccess } from "../generated/hooks/ledger/ledger";

export interface PortfolioStatsNormalized extends Omit<
  PortfolioStatsOutputDTOV1,
  "total_value_irr" | "change_24h_amount_irr"
> {
  total_value_irt: Irt;
  change_24h_amount_irt: Irt | null;
}

export interface LedgerGetPortfolioStatsResponseNormalized extends Omit<
  ledgerGetPortfolioStatsResponseSuccess,
  "data"
> {
  data: PortfolioStatsNormalized;
}

export function normalizePortfolioStats(
  stats: PortfolioStatsOutputDTOV1
): PortfolioStatsNormalized {
  const { total_value_irr, change_24h_amount_irr, ...rest } = stats;
  return {
    ...rest,
    total_value_irt: rialToIrt(total_value_irr),
    change_24h_amount_irt:
      change_24h_amount_irr == null ? null : rialToIrt(change_24h_amount_irr),
  };
}

export function normalizePortfolioStatsResponse(
  response: ledgerGetPortfolioStatsResponseSuccess
): LedgerGetPortfolioStatsResponseNormalized {
  return {
    ...response,
    data: normalizePortfolioStats(response.data),
  };
}
