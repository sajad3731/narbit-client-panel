import type { CurrencyMetaDTO } from "@narbit/data/model";

export type OtcTradeSide = "BUY" | "SELL" | "OTHER";

export function normalizeOtcTradeSide(
  side: string | null | undefined
): OtcTradeSide {
  const normalized = String(side ?? "").toUpperCase();
  if (normalized === "BUY") return "BUY";
  if (normalized === "SELL") return "SELL";
  return "OTHER";
}

export function resolveOtcTradeLegCurrencies(params: {
  side: string | null | undefined;
  baseCurrency: CurrencyMetaDTO;
  quoteCurrency: CurrencyMetaDTO;
}) {
  const normalizedSide = normalizeOtcTradeSide(params.side);
  const treatAsBuy = normalizedSide !== "SELL";

  return {
    side: normalizedSide,
    isBuy: normalizedSide === "BUY",
    isSell: normalizedSide === "SELL",
    payCurrency: treatAsBuy ? params.quoteCurrency : params.baseCurrency,
    receiveCurrency: treatAsBuy ? params.baseCurrency : params.quoteCurrency,
  };
}
