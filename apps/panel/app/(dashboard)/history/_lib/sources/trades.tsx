import {
  getOtcSearchTradesQueryKey,
  getReportSearchManualTradesQueryKey,
  normalizeOtcListTradesResponse,
  normalizeReportSearchManualTradesResponse,
  TradeSideType,
  type otcSearchTrades,
  type reportSearchManualTrades,
  type CurrencyType,
  type ManualTradeNormalized,
  type OtcSearchTradesParams,
  type OtcTradeNormalized,
  type ReportSearchManualTradesParams,
} from "@narbit/data";
import { otcReceivedAmount } from "@/app/(dashboard)/trade/otc-helpers";
import {
  AmountCell,
  CurrencyCell,
  DateCell,
  formatAmount,
  MutedCell,
  SidePill,
  StatusPill,
} from "../../_components/cells";
import { getDateRange } from "../date-range";
import type { SourceId, StatusGroup } from "../search-params";
import {
  manualTradeStatus,
  otcTradeStatus,
  otcTradeStatusLabel,
} from "../status";
import { explodedSearch, toApiOrder } from "./shared";
import { defineSource, type HistoryColumn, type HistoryQuery } from "./types";

const TRADE_FILTERS = ["time", "status", "currency"] as const;

const TRADE_EMPTY = {
  description: "هنوز معامله‌ای وجود ندارد.",
  action: { label: "شروع معامله", href: "/trade" },
};

type AmountValue = string | null | undefined;

interface TradeLegs {
  isBuy: boolean;
  paid: { logo: string; name: string; code: string; precision: string };
  received: { logo: string; name: string; code: string; precision: string };
}

function tradeColumns<T>(
  legsOf: (item: T) => TradeLegs,
  amountsOf: (item: T) => { paid: AmountValue; received: AmountValue },
  typeLabel: (item: T) => string,
  statusOf: (item: T) => StatusGroup,
  createdAt: (item: T) => string,
  statusLabelOf?: (item: T) => string | undefined
): HistoryColumn<T>[] {
  return [
    {
      id: "currency-paid",
      title: "ارز پرداختی",
      render: (item) => {
        const { paid } = legsOf(item);
        return (
          <CurrencyCell logo={paid.logo} name={paid.name} code={paid.code} />
        );
      },
    },
    {
      id: "currency-received",
      title: "ارز دریافتی",
      render: (item) => {
        const { received } = legsOf(item);
        return (
          <CurrencyCell
            logo={received.logo}
            name={received.name}
            code={received.code}
          />
        );
      },
    },
    {
      id: "amount-paid",
      title: "مقدار پرداختی",
      render: (item) => {
        const { paid } = legsOf(item);
        return (
          <AmountCell
            code={paid.code}
            amount={formatAmount(amountsOf(item).paid, paid.precision)}
          />
        );
      },
    },
    {
      id: "amount-received",
      title: "مقدار دریافتی",
      render: (item) => {
        const { received } = legsOf(item);
        return (
          <AmountCell
            code={received.code}
            amount={formatAmount(amountsOf(item).received, received.precision)}
          />
        );
      },
    },
    {
      id: "side",
      title: "جهت",
      width: "w-[70px]",
      render: (item) => <SidePill isBuy={legsOf(item).isBuy} />,
    },
    {
      id: "type",
      title: "نوع معامله",
      render: (item) => <MutedCell>{typeLabel(item)}</MutedCell>,
    },
    {
      id: "status",
      title: "وضعیت",
      width: "w-[70px]",
      render: (item) => (
        <StatusPill status={statusOf(item)} label={statusLabelOf?.(item)} />
      ),
    },
    {
      id: "date",
      title: "تاریخ",
      sortField: "date",
      render: (item) => <DateCell value={createdAt(item)} />,
    },
  ];
}

// ---------------------------------------------------------------- OTC trades

type OtcTradesRaw = Awaited<ReturnType<typeof otcSearchTrades>>;

function otcLegs(trade: OtcTradeNormalized): TradeLegs {
  const isBuy = trade.side === "BUY";
  const base = {
    logo: trade.base_currency.logo_url,
    name: trade.base_currency.persian_name,
    code: trade.base_currency.code,
    precision: trade.base_currency.precision,
  };
  const quote = {
    logo: trade.quote_currency.logo_url,
    name: trade.quote_currency.persian_name,
    code: trade.quote_currency.code,
    precision: trade.quote_currency.precision,
  };
  return { isBuy, paid: isBuy ? quote : base, received: isBuy ? base : quote };
}

function otcTradeSource(id: SourceId, side: TradeSideType | undefined) {
  return defineSource<OtcSearchTradesParams, OtcTradesRaw, OtcTradeNormalized>({
    id,
    filters: TRADE_FILTERS,
    getQueryKey: getOtcSearchTradesQueryKey,
    fetchPage: explodedSearch(getOtcSearchTradesQueryKey),
    buildParams: ({ filters, sort }: HistoryQuery) => {
      const range = filters.time ? getDateRange(filters.time) : undefined;
      return {
        side,
        created_at_from: range?.from,
        created_at_to: range?.to,
        status_types: filters.status
          ? otcTradeStatus.statusesOf(filters.status)
          : undefined,
        currency_types: filters.currency
          ? [filters.currency as CurrencyType]
          : undefined,
        sort_field: sort?.field === "date" ? "created_at" : undefined,
        sort_order: sort?.field === "date" ? toApiOrder(sort.order) : undefined,
      };
    },
    toPage: (raw) => {
      const { data } = normalizeOtcListTradesResponse(raw);
      return { items: data.items, total: data.total };
    },
    getKey: (trade) => trade.otc_trade_uuid,
    getHref: (trade) => `/history/trade/${trade.otc_trade_uuid}`,
    columns: tradeColumns(
      otcLegs,
      (trade) => ({
        paid: trade.input_amount,
        received: otcReceivedAmount(trade),
      }),
      (trade) => (trade.order_type === "MARKET" ? "معامله آنی" : "قیمت ثابت"),
      (trade) => otcTradeStatus.groupOf(trade.status_type),
      (trade) => trade.created_at,
      (trade) => otcTradeStatusLabel(trade.status_type)
    ),
    toMobileRow: (trade) => {
      const isBuy = trade.side === "BUY";
      return {
        logo: trade.base_currency.logo_url,
        title: `${isBuy ? "خرید" : "فروش"} ${trade.base_currency.persian_name}`,
        code: trade.base_currency.code,
        amount: formatAmount(
          isBuy ? otcReceivedAmount(trade) : trade.input_amount,
          trade.base_currency.precision
        ),
        status: otcTradeStatus.groupOf(trade.status_type),
        statusLabel: otcTradeStatusLabel(trade.status_type),
      };
    },
    empty: TRADE_EMPTY,
  });
}

export const allTradesSource = otcTradeSource("trade/all", undefined);
export const buyTradesSource = otcTradeSource("trade/buy", TradeSideType.BUY);
export const sellTradesSource = otcTradeSource(
  "trade/sell",
  TradeSideType.SELL
);

// ------------------------------------------------------------- manual trades

type ManualTradesRaw = Awaited<ReturnType<typeof reportSearchManualTrades>>;

function manualLegs(trade: ManualTradeNormalized): TradeLegs {
  const isBuy = trade.side_type === "BUY";
  const base = {
    logo: trade.base_currency_meta.logo_url,
    name: trade.base_currency_meta.persian_name,
    code: trade.base_currency_meta.code,
    precision: trade.base_currency_meta.precision,
  };
  const quote = {
    logo: trade.quote_currency_meta.logo_url,
    name: trade.quote_currency_meta.persian_name,
    code: trade.quote_currency_meta.code,
    precision: trade.quote_currency_meta.precision,
  };
  return { isBuy, paid: isBuy ? quote : base, received: isBuy ? base : quote };
}

export const manualTradesSource = defineSource<
  ReportSearchManualTradesParams,
  ManualTradesRaw,
  ManualTradeNormalized
>({
  id: "trade/manual",
  filters: TRADE_FILTERS,
  getQueryKey: getReportSearchManualTradesQueryKey,
  fetchPage: explodedSearch(getReportSearchManualTradesQueryKey),
  buildParams: ({ filters, sort }) => {
    const range = filters.time ? getDateRange(filters.time) : undefined;
    return {
      created_at_from: range?.from,
      created_at_to: range?.to,
      status_types: filters.status
        ? manualTradeStatus.statusesOf(filters.status)
        : undefined,
      base_currency_types: filters.currency
        ? [filters.currency as CurrencyType]
        : undefined,
      sort_field: sort?.field === "date" ? "created_at" : undefined,
      sort_order: sort?.field === "date" ? toApiOrder(sort.order) : undefined,
    };
  },
  toPage: (raw) => {
    const { data } = normalizeReportSearchManualTradesResponse(raw);
    return { items: data.items, total: data.total_count };
  },
  getKey: (trade) => trade.manual_trade_uuid,
  getHref: (trade) => `/history/trade/${trade.manual_trade_uuid}?type=manual`,
  columns: tradeColumns(
    manualLegs,
    (trade) => {
      const isBuy = trade.side_type === "BUY";
      return {
        paid: isBuy ? trade.quote_amount : trade.base_amount,
        received: isBuy ? trade.base_amount : trade.quote_amount,
      };
    },
    () => "معامله OTC",
    (trade) => manualTradeStatus.groupOf(trade.status_type),
    (trade) => trade.created_at
  ),
  toMobileRow: (trade) => {
    const { isBuy, received } = manualLegs(trade);
    return {
      logo: received.logo,
      title: `${isBuy ? "خرید" : "فروش"} ${received.name}`,
      code: received.code,
      amount: formatAmount(
        isBuy ? trade.base_amount : trade.quote_amount,
        received.precision
      ),
      status: manualTradeStatus.groupOf(trade.status_type),
    };
  },
  empty: { description: TRADE_EMPTY.description },
});
