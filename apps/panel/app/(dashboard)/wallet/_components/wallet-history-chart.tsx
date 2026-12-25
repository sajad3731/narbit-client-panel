"use client";

import React from "react";
import {
  YAxis,
  Button,
  Skeleton,
  Alert,
  AlertDescription,
  AlertTitle,
  cn,
  AreaChart,
  Area,
  XAxis,
  CartesianGrid,
  ChartTooltip,
  ResponsiveContainer,
} from "@narbit/uikit";
import { RefreshCw, AlertTriangle, TrendingUp } from "lucide-react";
import type { GetPortfolioHistoryNormalized } from "@narbit/data/hooks";
import { formatFaNumber } from "./formatters";
import { formatDate } from "@narbit/utils";

/**
 * Recharts tick/tooltip may pass undefined during layout. Throwing here sets
 * Next `hadRuntimeError` → Fast Refresh `window.location.reload()` loop in dev.
 */
function safeFormatChartDate(
  value: unknown,
  opts: Intl.DateTimeFormatOptions
): string {
  if (typeof value !== "number" && typeof value !== "string") {
    return "";
  }
  try {
    return formatDate(value, opts);
  } catch {
    return "";
  }
}

const DAYS_OPTIONS = [7, 14, 30, 90] as const;
type DaysOption = (typeof DAYS_OPTIONS)[number];

const DAYS_LABELS: Record<DaysOption, string> = {
  7: "۷ روز",
  14: "۱۴ روز",
  30: "۳۰ روز",
  90: "۹۰ روز",
};

interface WalletHistoryChartProps {
  historyData: GetPortfolioHistoryNormalized | undefined;
  isHistoryLoading: boolean;
  isHistoryError: boolean;
  onHistoryRetry: () => void;
  selectedCurrency: "TMN" | "USDT";
  selectedDays: number;
  onDaysChange: (days: number) => void;
  className?: string;
}

export function WalletHistoryChart({
  historyData,
  isHistoryLoading,
  isHistoryError,
  onHistoryRetry,
  selectedCurrency,
  selectedDays,
  onDaysChange,
  className,
}: WalletHistoryChartProps) {
  const historyPoints = (historyData?.data_points ?? []).map((pt) => ({
    date: pt.snapshot_date,
    value:
      selectedCurrency === "TMN"
        ? Number(pt.total_value_irt)
        : parseFloat(pt.total_value_usdt),
  }));

  const hasHistory = historyPoints.some((pt) => pt.value > 0);

  const values = historyPoints.map((d) => d.value);
  const minValue = values.length > 0 ? Math.min(...values) : 0;
  const maxValue = values.length > 0 ? Math.max(...values) : 0;
  const padding = (maxValue - minValue) * 0.5;

  function formatTooltipValue(value: number): string {
    return `${formatFaNumber(value)} ${selectedCurrency === "TMN" ? "تومان" : "تتر"}`;
  }

  return (
    <div className={cn("rounded-2xl bg-background", className)}>
      <div className="space-y-4 p-4 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <h3 className="min-w-max text-xs text-muted-foreground">
            تغییرات دارایی
          </h3>
          <div className="flex w-full gap-1">
            {DAYS_OPTIONS.map((d) => (
              <Button
                key={d}
                type="button"
                variant="outline"
                onClick={() => onDaysChange(d)}
                data-attr={`wallet-history-chart-range-btn-show-${d}-days`}
                id={`wallet-history-chart-range-btn-show-${d}-days`}
                className={cn(
                  "h-8 flex-1 rounded-md px-2.5 py-0! text-xs font-medium transition-colors",
                  selectedDays === d
                    ? "border-orange-500 text-orange-500"
                    : "border-border text-muted-foreground"
                )}
              >
                {DAYS_LABELS[d]}
              </Button>
            ))}
          </div>
        </div>

        {isHistoryError && (
          <Alert variant="destructive">
            <AlertTriangle className="size-4" />
            <AlertTitle>خطا</AlertTitle>
            <AlertDescription className="flex items-center justify-between gap-2">
              <span>دریافت نمودار ناموفق بود.</span>
              <Button
                variant="outline"
                size="sm"
                onClick={onHistoryRetry}
                data-attr="wallet-history-chart-retry-btn-retry-history"
                id="wallet-history-chart-retry-btn-retry-history"
              >
                <RefreshCw className="me-1 size-3" />
                تلاش مجدد
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {isHistoryLoading && (
          <Skeleton className="h-[220px] w-full rounded-xl" />
        )}

        {!isHistoryLoading && !isHistoryError && (
          <div className="h-[220px] w-full">
            {!hasHistory ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
                <TrendingUp className="size-10 opacity-30" />
                <p className="text-sm">داده‌ای برای نمایش وجود ندارد</p>
              </div>
            ) : (
              <div
                role="img"
                aria-label={`نمودار تغییرات دارایی در ${
                  DAYS_LABELS[selectedDays as DaysOption] ??
                  `${selectedDays} روز`
                }`}
                className="h-full w-full"
              >
                <div aria-hidden="true" className="h-full w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={historyPoints}
                      margin={{ top: 4, right: 0, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="walletHistGrad"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#22c55e"
                            stopOpacity={0.3}
                          />
                          <stop
                            offset="95%"
                            stopColor="#22c55e"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        vertical={false}
                        strokeDasharray="3 3"
                        stroke="hsl(var(--border))"
                      />
                      <XAxis
                        dataKey="date"
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value: number) =>
                          safeFormatChartDate(value, {
                            day: "2-digit",
                            month: "2-digit",
                          })
                        }
                        tick={({ x, y, payload }) => (
                          <text
                            x={x}
                            y={y}
                            dy={16}
                            textAnchor="middle"
                            className="text-xs"
                            style={{ fill: "var(--muted-foreground)" }}
                          >
                            {safeFormatChartDate(payload?.value, {
                              day: "2-digit",
                              month: "2-digit",
                            })}
                          </text>
                        )}
                        className="text-xs"
                        tickMargin={1}
                        minTickGap={10}
                      />

                      <YAxis
                        hide={true}
                        domain={[minValue - padding, maxValue + padding]}
                      />
                      <ChartTooltip
                        content={({
                          payload,
                          label,
                        }: {
                          payload?: ReadonlyArray<{
                            value?: unknown;
                            payload?: { date?: unknown };
                          }>;
                          label?: unknown;
                        }) => {
                          const date = label ?? payload?.[0]?.payload?.date;
                          if (date == null || !payload?.length) return null;

                          return (
                            <div className="size- inline-flex flex-col items-end justify-center gap-2 rounded-lg border-2 border-muted bg-muted/50 p-2 backdrop-blur-xs">
                              <span className="text-xs text-foreground">
                                {formatTooltipValue(
                                  payload[0]?.value as number
                                )}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {safeFormatChartDate(date, {
                                  day: "2-digit",
                                  month: "2-digit",
                                  year: "numeric",
                                })}
                              </span>
                            </div>
                          );
                        }}
                        wrapperClassName="bg-transparent border-none shadow-none"
                      />
                      <Area
                        type="monotone"
                        dataKey="value"
                        stroke="#22c55e"
                        strokeWidth={2}
                        fill="url(#walletHistGrad)"
                        dot={false}
                        activeDot={{ r: 4, fill: "#22c55e" }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
