"use client";

import { TrendingDown, TrendingUp } from "lucide-react";
import { decimalize, formatDate, formatNumberWithCommas } from "@narbit/utils";
import { type FC, useId, useMemo, useState } from "react";
import { Button, Skeleton, cn } from "@narbit/uikit";
import {
  AreaChart,
  Area,
  ChartTooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "@narbit/uikit/components/ui/chart";
import { usePricesGetMarketStatsV2Normalized } from "@narbit/data/hooks";
import type { CurrencyType } from "@narbit/data/model";
import { RemoteLogoImage } from "@/components/remote-logo-image";
import StatefulText from "@/components/stateful-text/StatefulText";
import { sameTradeCurrencyCode } from "@/lib/trade-href";
import { toCurrencyType } from "../otc-helpers";
import { toLivePrice } from "./chart-live-price";
import {
  ChartEmptyState,
  ChartLoadingState,
  ChartUnavailableState,
} from "./chart-states";
import { useTradeChartCandles } from "./use-trade-chart-candles";
import { isUsdtIrtPair } from "./usdt-irt-notice";
import { DEFAULT_TIME, timeList, type TimeValue } from "./chart-timeframes";

const FALLBACK_CHART_COLOR = "#FCD434";

function unitLabel(code: string | undefined): string {
  if (!code) return "";
  if (code === "IRR" || code === "TMN") return "تومان";
  if (code === "USDT") return "تتر";
  return code;
}

/**
 * The asset's USDT price under the main price carries information only for a
 * Toman-quoted pair whose coin is not USDT itself.
 */
export function showsSecondaryUsdtPrice(base: string, quote: string): boolean {
  return (
    sameTradeCurrencyCode(quote, "IRR") && !sameTradeCurrencyCode(base, "USDT")
  );
}

interface PriceSectionProps {
  /** The traded coin of the selected pair; this is what the chart plots. */
  currency: string;
  /** The pair's other side; prices the header and the candles. */
  quoteCurrency: string;
  /**
   * The trade card's live quote price for the selected side, in the quote
   * unit. Only the header shows it; the chart plots the API candles as is.
   */
  livePrice: string | undefined;
  isLivePriceLoading: boolean;
  layout?: "desktop" | "mobile";
}

const PriceSection: FC<PriceSectionProps> = ({
  currency,
  quoteCurrency,
  livePrice,
  isLivePriceLoading,
  layout = "desktop",
}) => {
  const [activeTime, setActiveTime] = useState<TimeValue>(DEFAULT_TIME);
  // Index of the hovered point; the X axis shows only that point's label.
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  // useId yields ":r1:"-style ids, which break `url(#…)` references.
  const gradientId = `price-gradient-${useId().replace(/:/g, "")}`;
  const isMobile = layout === "mobile";

  const currencyType: CurrencyType = toCurrencyType(currency);
  const isIrrMarket = sameTradeCurrencyCode(quoteCurrency, "IRR");
  const isChartHidden = isUsdtIrtPair(currency, quoteCurrency);
  const showSecondaryPrice = showsSecondaryUsdtPrice(currency, quoteCurrency);

  const { data: statsRes, isLoading: isStatsLoading } =
    usePricesGetMarketStatsV2Normalized(
      { currency_types: [currencyType] },
      { query: { enabled: Boolean(currency) } }
    );

  const {
    candles,
    candleQuoteCurrency,
    currencyMeta: sparklineMeta,
    hourly,
    isLoading: isChartLoading,
    isError: isChartError,
  } = useTradeChartCandles({
    base: currency,
    quote: quoteCurrency,
    days: activeTime,
    enabled: Boolean(currency && quoteCurrency) && !isChartHidden,
  });

  const stats = useMemo(() => {
    const list = isIrrMarket
      ? statsRes?.data.irt_items
      : statsRes?.data.usdt_items;
    return list?.find((item) => item.currency.code === currencyType);
  }, [statsRes, isIrrMarket, currencyType]);

  const currencyMeta = sparklineMeta ?? stats?.currency;
  const chartColor = currencyMeta?.color_palette || FALLBACK_CHART_COLOR;
  const chartUnit = unitLabel(candleQuoteCurrency);

  const change =
    activeTime === 1
      ? stats?.change_24h
      : activeTime === 7
        ? stats?.change_7d
        : stats?.change_30d;
  const changeText =
    change == null ? undefined : decimalize(change).toDP(2).toFixed();

  const headerPrice = toLivePrice(livePrice);
  const priceUnit = isIrrMarket ? "تومان" : "تتر";

  const chartData = useMemo(() => {
    if (!candles || isChartLoading) return [];
    return candles.map((candle, index) => ({
      // Unique axis key: time-only labels can repeat within one series, and the
      // category axis would collapse equal labels onto one x position.
      index,
      // Recharts plots numbers; `close` keeps the exact string for display.
      price: decimalize(candle.close).toNumber(),
      close: candle.close,
      date: candle.timestamp
        ? hourly
          ? // toLocaleDateString would prepend the date; the hourly axis is time only.
            formatDate(
              candle.timestamp,
              { hour: "2-digit", minute: "2-digit" },
              "toLocaleTimeString"
            )
          : formatDate(candle.timestamp, { day: "2-digit", month: "2-digit" })
        : "",
      fullDate: candle.timestamp
        ? formatDate(
            candle.timestamp,
            hourly
              ? {
                  year: "numeric",
                  month: "2-digit",
                  day: "2-digit",
                  hour: "2-digit",
                  minute: "2-digit",
                }
              : { year: "numeric", month: "2-digit", day: "2-digit" }
          )
        : undefined,
    }));
  }, [candles, isChartLoading, hourly]);

  const { minClose, maxClose } = useMemo(() => {
    const closes = chartData.map((d) => d.close);
    return {
      minClose: closes.reduce<string | undefined>(
        (min, c) => (min == null || decimalize(c).lt(min) ? c : min),
        undefined
      ),
      maxClose: closes.reduce<string | undefined>(
        (max, c) => (max == null || decimalize(c).gt(max) ? c : max),
        undefined
      ),
    };
  }, [chartData]);
  const minValue = decimalize(minClose).toNumber();
  const maxValue = decimalize(maxClose).toNumber();
  const padding = (maxValue - minValue) * 0.5;
  const changeLabel =
    timeList.find((item) => item.value === activeTime)?.changeLabel ?? "";
  const isStatsPending = isStatsLoading || !stats;
  const isMinMaxPending = !isChartHidden && isChartLoading;

  const changeNode = isStatsPending ? (
    <Skeleton className={cn("w-12 rounded-full", isMobile ? "h-5" : "h-6")} />
  ) : (
    <div className="flex items-center gap-1">
      <StatefulText
        isPercentage
        isColorful
        showPlusIcon={isMobile}
        className={cn(isMobile ? "text-sm font-bold" : "text-base font-medium")}
      >
        {changeText}
      </StatefulText>
      {isMobile || decimalize(changeText).isZero() ? null : decimalize(
          changeText
        ).greaterThan(0) ? (
        <TrendingUp className="size-4 text-green-500" />
      ) : (
        <TrendingDown className="size-4 text-red-500" />
      )}
    </div>
  );

  const secondaryPriceNode = showSecondaryPrice ? (
    isStatsPending ? (
      <Skeleton className="h-4 w-24 rounded-full" />
    ) : (
      <p className="text-xs font-medium text-muted-foreground">
        {formatNumberWithCommas(stats.price_in_usdt)} تتر
      </p>
    )
  ) : null;

  const chart = (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-2xl border border-muted py-6",
        isMobile ? "h-72" : "h-[416px]"
      )}
    >
      {isChartHidden ? (
        <ChartUnavailableState />
      ) : isChartLoading ? (
        <div
          role="status"
          aria-label="در حال پردازش نمودار"
          className="size-full"
        >
          <ChartLoadingState />
        </div>
      ) : isChartError || chartData.length === 0 ? (
        <ChartEmptyState />
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 8, right: 0, left: 0, bottom: 0 }}
            onMouseMove={(state) =>
              setHoverIndex(
                state?.isTooltipActive &&
                  typeof state.activeTooltipIndex === "number"
                  ? state.activeTooltipIndex
                  : null
              )
            }
            onMouseLeave={() => setHoverIndex(null)}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={chartColor} stopOpacity={0.3} />
                <stop offset="80%" stopColor={chartColor} stopOpacity={0} />
              </linearGradient>
            </defs>

            <XAxis
              dataKey="index"
              axisLine={false}
              tickLine={false}
              interval={0}
              tick={
                <HoverTick
                  hoverIndex={hoverIndex}
                  lastIndex={chartData.length - 1}
                  label={hoverIndex === null ? "" : chartData[hoverIndex]?.date}
                />
              }
            />

            <YAxis hide domain={[minValue - padding, maxValue + padding]} />

            <ChartTooltip
              content={<CustomTooltip unit={chartUnit} />}
              cursor={{
                stroke: "var(--muted-foreground)",
                strokeDasharray: "4 4",
              }}
            />

            <Area
              type="monotone"
              dataKey="price"
              stroke={chartColor}
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              dot={
                isMobile ? { r: 3, fill: chartColor, stroke: "none" } : false
              }
              activeDot={{
                r: 6,
                fill: "var(--background)",
                stroke: chartColor,
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );

  const timeButtons = (
    <div className={cn("flex items-center gap-2", isMobile && "w-full")}>
      {timeList.map((item) => (
        <Button
          key={item.value}
          className={cn(
            "h-10 min-w-20 rounded-lg px-3 text-sm font-medium hover:bg-secondary/50",
            isMobile && "flex-1",
            activeTime === item.value
              ? "bg-secondary text-primary"
              : "bg-transparent text-muted-foreground"
          )}
          onClick={() => setActiveTime(item.value)}
          data-attr={`trade-chart-range-btn-${item.value}d`}
          id={`trade-chart-range-btn-${item.value}d${isMobile ? "-mobile" : ""}`}
        >
          {item.label}
        </Button>
      ))}
    </div>
  );

  if (isMobile) {
    return (
      <section className="flex w-full flex-col gap-6" dir="rtl">
        <div className="flex items-start gap-4">
          <div className="flex flex-1 flex-col gap-1">
            {isLivePriceLoading ? (
              <Skeleton className="h-5 w-24 rounded-full" />
            ) : (
              <div className="flex items-center gap-1 text-sm font-bold text-foreground">
                <StatefulText>{headerPrice}</StatefulText>
                <span>{priceUnit}</span>
              </div>
            )}
            {secondaryPriceNode}
          </div>
          <div className="flex w-[95px] flex-col items-end gap-1">
            {changeNode}
            <p className="text-xs font-medium text-muted-foreground">
              {changeLabel}
            </p>
          </div>
        </div>
        {chart}
        {timeButtons}
      </section>
    );
  }

  return (
    <section
      className="flex h-full w-full flex-col items-center justify-between gap-[13.3px]"
      dir="rtl"
    >
      <div className="flex w-full items-start justify-between">
        <h2 className="flex h-8 items-center text-xl font-bold tracking-[-0.6px] text-foreground">
          {currencyMeta ? (
            `نمودار ${currencyMeta.persian_name}`
          ) : (
            <Skeleton className="h-7 w-28 rounded-full" />
          )}
        </h2>
        <div className="flex items-start gap-2">
          <div className="flex h-8 items-center">{changeNode}</div>
          <div className="flex flex-col items-end gap-0.5">
            {isLivePriceLoading ? (
              <Skeleton className="h-8 w-36 rounded-full" />
            ) : (
              <div className="flex items-center gap-1.5">
                <StatefulText className="text-2xl font-semibold tracking-[-0.6px] text-foreground">
                  {headerPrice}
                </StatefulText>
                <span className="text-sm font-medium text-muted-foreground">
                  {priceUnit}
                </span>
              </div>
            )}
            {/* The slot stays reserved so the chart below never shifts when
                the pair turns out to be (or switches to) a Toman one. The
                title and change badge align to the price row (h-8) alone, so
                an empty slot never pulls them off the price line. */}
            {secondaryPriceNode ?? <div aria-hidden className="h-4" />}
          </div>
        </div>
      </div>
      {chart}
      <div className="flex items-center justify-center gap-4">
        <MinMaxItem
          label="بیشترین قیمت"
          value={maxClose}
          pending={isMinMaxPending}
        />
        <div className="h-3.5 w-px bg-border" />
        <MinMaxItem
          label="کمترین قیمت"
          value={minClose}
          pending={isMinMaxPending}
        />
      </div>
      {timeButtons}
    </section>
  );
};

export default PriceSection;

/** Coin logo + "نمودار قیمت X" title for the mobile sheet header. */
export function PriceSectionTitle({ currency }: { currency: string }) {
  const currencyType = toCurrencyType(currency);
  const { data } = usePricesGetMarketStatsV2Normalized(
    { currency_types: [currencyType] },
    { query: { enabled: Boolean(currency) } }
  );
  const meta = data?.data.irt_items
    .concat(data.data.usdt_items)
    .find((item) => item.currency.code === currencyType)?.currency;

  return (
    <div className="flex items-center gap-4">
      <div className="relative size-8 shrink-0">
        {/* The blur sits on a plain wrapper: iOS Safari paints a square box when
            `filter` shares an element with `overflow-hidden` + `rounded-full`. */}
        <div className="absolute inset-0 blur-sm" aria-hidden>
          <RemoteLogoImage
            src={meta?.logo_url}
            alt=""
            size={32}
            pending={!meta}
          />
        </div>
        <RemoteLogoImage
          src={meta?.logo_url}
          alt={meta?.persian_name ?? currency}
          size={32}
          pending={!meta}
          fallbackText={currency}
          className="absolute inset-0"
        />
      </div>
      <span className="text-xl font-bold tracking-[-0.6px] text-primary">
        نمودار قیمت {meta?.persian_name ?? ""}
      </span>
    </div>
  );
}

function MinMaxItem({
  label,
  value,
  pending,
}: {
  label: string;
  value: string | undefined;
  pending: boolean;
}) {
  return (
    <div className="flex items-center gap-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      {pending ? (
        <Skeleton className="h-5 w-14 rounded-full" />
      ) : (
        <StatefulText className="text-sm text-foreground">{value}</StatefulText>
      )}
    </div>
  );
}

interface HoverTickProps {
  x?: number;
  y?: number;
  payload?: { index: number };
  hoverIndex: number | null;
  lastIndex: number;
  /** Label of the hovered point. */
  label?: string;
}

/** X tick that renders its label only while its point is hovered. */
function HoverTick({
  x,
  y,
  payload,
  hoverIndex,
  lastIndex,
  label,
}: HoverTickProps) {
  if (!payload || payload.index !== hoverIndex) return null;
  // Keep the edge labels inside the plot instead of clipping them.
  const textAnchor =
    payload.index === 0
      ? "start"
      : payload.index === lastIndex
        ? "end"
        : "middle";

  return (
    <text
      x={x}
      y={y}
      dy={12}
      textAnchor={textAnchor}
      fontSize={10}
      fill="var(--muted-foreground)"
    >
      {label}
    </text>
  );
}

interface TooltipPayload {
  payload: { close: string; fullDate?: string };
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayload[];
  unit: string;
}

function CustomTooltip({ active, payload, unit }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const { close, fullDate } = payload[0].payload;

  return (
    <div
      className="flex flex-col items-start gap-0.5 rounded-lg bg-muted/50 p-2 text-[10px] leading-4 backdrop-blur-[4px]"
      dir="rtl"
    >
      <p className="text-foreground">
        {formatNumberWithCommas(close)} {unit}
      </p>
      {fullDate && <p className="text-muted-foreground">{fullDate}</p>}
    </div>
  );
}
