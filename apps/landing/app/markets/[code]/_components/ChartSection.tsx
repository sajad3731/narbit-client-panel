"use client";

import { useIsMobile } from "@/lib/hooks/useIsMobile";
import { useSignedIn } from "@/lib/hooks/useSession";
import { panelTradeCta } from "@/lib/utils/panel-links";
import { type Dictionary } from "@narbit/i18n";
import { Button, ChartTooltip, Skeleton } from "@narbit/uikit";
import { useId, useState, useSyncExternalStore } from "react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import {
  type CurrencyType,
  usePricesGetCurrencySparklineNormalized,
  usePricesGetMarketStatsV2Normalized,
} from "@narbit/data";
import { decimalize, formatDate, formatIrt } from "@narbit/utils";
import {
  marketStatsParams,
  pickMarketStatsItem,
} from "@/lib/utils/market-stats";
import Link from "next/link";

interface ChartSectionProps {
  dictionary: Dictionary;
  code: string;
}

const durationsList = [
  {
    value: 1,
    label: "1 روز",
  },
  {
    value: 7,
    label: "7 روز",
  },
  {
    value: 14,
    label: "14 روز",
  },
  {
    value: 30,
    label: "30 روز",
  },
];

function formatTooltipValue(value: number | undefined): string {
  if (value == null || Number.isNaN(value)) {
    return "—";
  }
  return `${formatIrt(decimalize(value).toDP(2).toFixed(), {
    maximumFractionDigits: 2,
  })} تتر`;
}

function formatDateLabel(snapshot_date: string | number | undefined): string {
  if (snapshot_date == null) {
    return "";
  }
  return String(snapshot_date);
}
const formatY = (value: number) => value.toLocaleString();

/**
 * Head-room above the highest close and below the lowest, as a fraction of the
 * series' own span — not of the price. Scaling by price would set the axis from
 * the coin's absolute value rather than from how far it actually moved: a 2.9%
 * BTC day would be drawn on a 19,000-Toman axis and read as a flat line.
 */
const Y_AXIS_PADDING = 0.1;

/**
 * Round the padded bounds outward to a readable step.
 *
 * With an explicit numeric domain recharts interpolates ticks straight from the
 * bounds, so raw padded values produce labels like "69,621.39". Snapping to a
 * power-of-ten step (scaled to the span) restores the round numbers that the
 * "auto" domain used to give us, without giving back the padding.
 */
function niceStep(span: number): number {
  if (!Number.isFinite(span) || span <= 0) return 1;
  return Math.pow(10, Math.floor(Math.log10(span)) - 1);
}

/**
 * Y range for the price series: the data's own min/max with 10% of the span
 * added at each end. Recharts' "auto" fits the extremes flush against the top
 * and bottom edges, which clips the stroke and leaves a day's move looking like
 * it filled the whole card. The padding gives the curve somewhere to sit while
 * keeping the movement itself legible.
 */
function priceDomain(values: number[]): [number, number] | ["auto", "auto"] {
  if (values.length === 0) return ["auto", "auto"];

  const min = Math.min(...values);
  const max = Math.max(...values);

  // A perfectly flat series has no span to scale — fall back to a band around
  // the value itself so the line lands mid-card instead of on an empty axis.
  if (min === max) {
    const pad = Math.abs(min) * Y_AXIS_PADDING || 1;
    return [min - pad, max + pad];
  }

  const span = max - min;
  const low = min - span * Y_AXIS_PADDING;
  const high = max + span * Y_AXIS_PADDING;
  const step = niceStep(high - low);

  return [Math.floor(low / step) * step, Math.ceil(high / step) * step];
}

/** Brand orange used when the coin has no usable `color_palette`. */
const FALLBACK_CHART_COLORS = {
  stroke: "#ff5500",
  stops: ["#ff5500", "#ff3300", "#ff2200"],
} as const;

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

/**
 * Stroke and gradient stops for the area. `color_palette` is a single hex
 * string from the backend; anything else (null, empty, malformed) keeps the
 * original orange ramp.
 */
function chartColors(palette: string | null | undefined): {
  stroke: string;
  stops: readonly [string, string, string];
} {
  const color = palette?.trim();
  if (!color || !HEX_COLOR.test(color)) return FALLBACK_CHART_COLORS;
  return { stroke: color, stops: [color, color, color] };
}

/** Mount detection for values that must not be evaluated during prerender. */
const subscribeToNothing = () => () => {};
const getMountedSnapshot = () => true;
const getServerSnapshot = () => false;

const ChartSection = ({ code }: ChartSectionProps) => {
  const isMobile = useIsMobile();
  const signedIn = useSignedIn();
  // const [activeChart, setActiveChart] = useState<"NARBIT" | "GLOBAL">("NARBIT");
  const [activeTime, setActiveTime] = useState(1);
  // useId output contains characters (":", "«»") that break `url(#…)`.
  const gradientId = `coin-chart-gradient-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  // `new Date()` must not run while the shell is being prerendered — under
  // Cache Components it is an unstable value that would be frozen into the
  // static HTML instead of reflecting the visitor's own "today". Gating on a
  // mounted flag keeps the call client-only without a setState-in-effect
  // cascade. The heading sits behind the loading branch anyway, so there is
  // nothing to see before the first client render.
  const isMounted = useSyncExternalStore(
    subscribeToNothing,
    getMountedSnapshot,
    getServerSnapshot
  );
  const today = isMounted ? new Date().toISOString() : null;

  const {
    data: marketStats,
    isLoading: isMarketStatsLoading,
    isError: isMarketStatsError,
  } = usePricesGetMarketStatsV2Normalized(marketStatsParams(code));

  const info = pickMarketStatsItem(marketStats?.data, code);

  const { data: sparkline, isError: isSparklineError } =
    usePricesGetCurrencySparklineNormalized(code as CurrencyType, {
      days: activeTime,
      interval: activeTime === 1 ? "HOURLY" : "DAILY",
    });

  const colors = chartColors(
    sparkline?.data.currency_type_meta?.color_palette ??
      info?.currency.color_palette
  );

  const chartData = sparkline?.data.candles
    ? sparkline.data.candles.map((item) => ({
        time:
          activeTime === 1
            ? formatDate(
                item.timestamp,
                { hour: "2-digit", minute: "2-digit", hour12: false },
                "toLocaleTimeString"
              )
            : formatDate(item.timestamp, { day: "numeric", month: "numeric" }),
        value: item.close,
      }))
    : [];

  // Not memoized: `chartData` is rebuilt every render, so a memo keyed on it
  // would recompute anyway — and this is a min/max over at most 30 points.
  const yDomain = priceDomain(
    chartData.map((point) => Number(point.value)).filter(Number.isFinite)
  );

  return (
    <section className="w-full bg-linear-to-b from-primary-foreground to-background px-4 py-10 md:bg-primary-foreground md:bg-none">
      {isMarketStatsError || isMarketStatsLoading ? (
        <Loading />
      ) : (
        <div className="mx-auto w-full max-w-[1040px]">
          <h2 className="text-base font-bold text-foreground">
            نمودار قیمت {info?.currency.persian_name}
            {today
              ? ` (${formatDate(today, {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })})`
              : ""}
          </h2>
          <div className="mt-4 flex w-full flex-col items-center justify-between md:flex-row">
            <div className="flex w-full items-center gap-x-2 md:w-auto">
              {durationsList.map((item) => (
                <div
                  key={item.value}
                  className={`flex-1 cursor-pointer rounded-lg border px-4 py-2 text-xs font-medium md:flex-none ${activeTime === item.value ? "border-orange-600 text-orange-600" : "border-border text-muted-foreground"}`}
                  onClick={() => {
                    setActiveTime(item.value);
                  }}
                  data-attr="landing-coin-chart-range-chip-change-chart-range"
                  id={`landing-coin-chart-range-chip-change-chart-range-${item.value}`}
                  data-ph-capture-attribute-range={String(item.value)}
                >
                  {item.label}
                </div>
              ))}
            </div>
            <Link
              href={panelTradeCta({ base: code, signedIn })}
              data-attr="landing-coin-chart-cta-link-go-to-signin"
              id="landing-coin-chart-cta-link-go-to-signin"
              data-ph-capture-attribute-asset={code}
            >
              <Button variant={"default"} className="hidden md:block">
                شروع معامله
              </Button>
            </Link>
          </div>
          {isSparklineError ? (
            <Skeleton className="mt-4 h-[460px] w-full rounded-2xl md:rounded-lg md:p-5" />
          ) : (
            <div className="mt-4 h-[460px] w-full rounded-2xl border border-muted bg-background md:rounded-lg md:border-none md:p-5">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  // left: 0 so YAxis is flush with SVG edge.
                  // Visual left padding comes from the wrapper div.
                  // right: 0 mirrors the same spacing on the right.
                  margin={{ top: 10, right: 0, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor={colors.stops[0]}
                        stopOpacity={0.5}
                      />
                      <stop
                        offset="60%"
                        stopColor={colors.stops[1]}
                        stopOpacity={0.15}
                      />
                      <stop
                        offset="100%"
                        stopColor={colors.stops[2]}
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  {/*
                    Horizontal grid lines only.
                    Recharts draws them inside the PLOT area — which starts at the
                    right edge of the YAxis column — so they never touch the labels.
                  */}
                  <CartesianGrid
                    vertical={false}
                    horizontal={!isMobile}
                    stroke="#7c7c7c"
                    strokeOpacity={0.2}
                    strokeDasharray=""
                  />

                  <XAxis
                    dataKey="time"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#6b7280", fontSize: 11 }}
                    dy={isMobile ? 4 : 8}
                    minTickGap={20}
                  />

                  {/*
                    width={58}: reserves exactly enough room for "75,000".
                    dx={-4}: slight nudge so label has a tiny gap from the plot edge.
                    Grid lines render in the plot area (right of this column),
                    so labels and lines are structurally separated — no overlap possible.
                  */}
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#6b7280", fontSize: 11 }}
                    tickFormatter={formatY}
                    domain={yDomain}
                    width={58}
                    dx={-50}
                    hide={isMobile}
                  />

                  <ChartTooltip
                    content={({ payload, label }) => {
                      const value = payload?.[0]?.value;
                      const numericValue =
                        typeof value === "number"
                          ? value
                          : typeof value === "string"
                            ? Number(value)
                            : undefined;
                      return (
                        <div className="size- inline-flex flex-col items-end justify-center gap-2 rounded-lg border-2 border-muted bg-muted/50 p-2 backdrop-blur-xs">
                          <span className="text-xs text-foreground">
                            {formatTooltipValue(numericValue)}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatDateLabel(
                              typeof label === "string" ||
                                typeof label === "number"
                                ? label
                                : undefined
                            )}
                          </span>
                        </div>
                      );
                    }}
                    wrapperClassName="bg-transparent border-none shadow-none"
                  />

                  <Area
                    // monotone: smooth, but monotonicity-preserving, so the
                    // curve never bulges past a price the series actually hit.
                    type="monotone"
                    dataKey="value"
                    stroke={colors.stroke}
                    strokeWidth={2}
                    fill={`url(#${gradientId})`}
                    dot={false}
                    activeDot={{
                      r: 4,
                      fill: colors.stroke,
                      stroke: "#fff",
                      strokeWidth: 2,
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
          <p className="mt-4 block text-center text-xs font-medium text-muted-foreground md:hidden">
            برای مشاهده قیمت نقطه مورد نظر روی نمودار بزنید.
          </p>
          <Link
            href={panelTradeCta({ base: code, signedIn })}
            className="mt-4 block md:hidden"
            data-attr="landing-coin-chart-mobile-cta-link-go-to-signin"
            id="landing-coin-chart-mobile-cta-link-go-to-signin"
            data-ph-capture-attribute-asset={code}
          >
            <Button variant={"default"} className="w-full" size={"lg"}>
              شروع معامله
            </Button>
          </Link>
        </div>
      )}
    </section>
  );
};

export default ChartSection;

const Loading = () => {
  return (
    <div className="mx-auto w-full max-w-[1040px]">
      <Skeleton className="h-6 w-[200px] rounded-full" />
      <div className="mt-4 flex w-full flex-col items-center justify-between md:flex-row">
        <div className="flex w-full items-center gap-x-2 md:w-auto">
          {[1, 2, 3, 4].map((item) => (
            <Skeleton
              key={item}
              className="h-[33px] flex-1 rounded-lg md:w-20 md:flex-none"
            />
          ))}
        </div>
        <Skeleton className="hidden h-10 w-[150px] rounded-lg md:block" />
      </div>
      <Skeleton className="mt-4 h-[460px] w-full rounded-2xl md:rounded-lg md:p-5" />
      <Skeleton className="mx-auto mt-4 block h-4 w-20 md:hidden" />
      <Skeleton className="mt-4 h-14 w-full rounded-lg md:hidden" />
    </div>
  );
};
