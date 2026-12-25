import type { SourceId } from "../search-params";
import {
  cryptoDepositsSource,
  cryptoWithdrawsSource,
  fiatDepositsSource,
  fiatWithdrawsSource,
  internalDepositsSource,
  internalWithdrawsSource,
} from "./transfers";
import {
  allTradesSource,
  buyTradesSource,
  manualTradesSource,
  sellTradesSource,
} from "./trades";
import type { AnyHistorySource } from "./types";

export const HISTORY_SOURCES: Record<SourceId, AnyHistorySource> = {
  "trade/all": allTradesSource,
  "trade/buy": buyTradesSource,
  "trade/sell": sellTradesSource,
  "trade/manual": manualTradesSource,
  "deposit/fiat": fiatDepositsSource,
  "deposit/crypto": cryptoDepositsSource,
  "deposit/internal": internalDepositsSource,
  "withdraw/fiat": fiatWithdrawsSource,
  "withdraw/crypto": cryptoWithdrawsSource,
  "withdraw/internal": internalWithdrawsSource,
} as Record<SourceId, AnyHistorySource>;

export type { AnyHistorySource, HistoryColumn, MobileRowModel } from "./types";
