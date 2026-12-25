"use client";

import React from "react";
import {
  RechartsPieChart,
  RechartsPie,
  Cell,
  ResponsiveContainer,
  Button,
  Skeleton,
  Alert,
  AlertDescription,
  AlertTitle,
  cn,
} from "@narbit/uikit";
import { RefreshCw, AlertTriangle } from "lucide-react";
import type { GetAllocationNormalized } from "@narbit/data/hooks";
import { formatFaNumber, maskPercent } from "./formatters";

/** Used for a coin whose `color_palette` is missing or not a hex colour. */
const PIE_COLORS = ["#FF5C00E5", "#FF5C00B2", "#FF5C0099", "#FF5C0080"];

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

/** The coin's own colour from the API, else a brand-orange shade. */
function sliceColor(palette: string | null | undefined, idx: number): string {
  const color = palette?.trim();
  return color && HEX_COLOR.test(color)
    ? color
    : PIE_COLORS[idx % PIE_COLORS.length];
}

const TOP_LEGEND_COUNT = 4;

interface WalletAllocationChartProps {
  allocationData: GetAllocationNormalized | undefined;
  isAllocationLoading: boolean;
  isAllocationError: boolean;
  onAllocationRetry: () => void;
  /** When false, legend percentages are masked like the balance. */
  isBalanceVisible: boolean;
  /** Pie outer/inner radius in pixels. */
  size?: number;
  /** Maximum number of legend entries before grouping into "سایر". */
  maxLegendItems?: number;
  /** Render the legend as horizontal pills (compact) instead of stacked rows. */
  legendVariant?: "rows" | "compact";
  className?: string;
}

interface AllocationSlice {
  code: string;
  name: string | null | undefined;
  percent: number;
  color: string;
}

function buildSlices(
  data: GetAllocationNormalized | undefined,
  maxItems: number
): AllocationSlice[] {
  const all = (data?.accounts ?? [])
    .map((acc, idx) => ({
      code: acc.currency.code,
      name: acc.currency.persian_name,
      percent: parseFloat(acc.allocation_percent),
      color: sliceColor(acc.currency.color_palette, idx),
    }))
    .filter((s) => Number.isFinite(s.percent) && s.percent > 0)
    .sort((a, b) => b.percent - a.percent);

  if (all.length <= maxItems) return all;

  const top = all.slice(0, maxItems - 1);
  const rest = all.slice(maxItems - 1);
  const restPercent = rest.reduce((sum, s) => sum + s.percent, 0);
  return [
    ...top,
    {
      code: "سایر",
      name: "سایر",
      percent: restPercent,
      color: "#94a3b8",
    },
  ];
}

export function WalletAllocationChart({
  allocationData,
  isAllocationLoading,
  isAllocationError,
  onAllocationRetry,
  isBalanceVisible,
  size = 175,
  maxLegendItems = TOP_LEGEND_COUNT,
  legendVariant = "rows",
  className,
}: WalletAllocationChartProps) {
  const slices = buildSlices(allocationData, maxLegendItems);
  const hasAllocation = slices.length > 0;
  const innerRadius = Math.round(size * 0.38);
  const outerRadius = Math.round(size * 0.5);
  const formatSlicePercent = (percent: number) =>
    isBalanceVisible ? `${formatFaNumber(percent, 1)}٪` : maskPercent();
  const chartAriaLabel = hasAllocation
    ? `نمودار تخصیص دارایی‌ها: ${slices
        .map((s) =>
          isBalanceVisible
            ? `${s.code} ${formatFaNumber(s.percent, 1)} درصد`
            : s.code
        )
        .join("، ")}`
    : "نمودار تخصیص دارایی‌ها — بدون داده";

  if (isAllocationError) {
    return (
      <div className={cn("w-full", className)}>
        <Alert variant="destructive">
          <AlertTriangle className="size-4" />
          <AlertTitle>خطا</AlertTitle>
          <AlertDescription className="flex items-center justify-between gap-2">
            <span>دریافت تخصیص ناموفق بود.</span>
            <Button
              variant="outline"
              size="sm"
              onClick={onAllocationRetry}
              data-attr="wallet-allocation-chart-retry-btn-retry-allocation"
              id="wallet-allocation-chart-retry-btn-retry-allocation"
            >
              <RefreshCw className="me-1 size-3" />
              تلاش مجدد
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (isAllocationLoading) {
    return (
      <div
        className={cn("flex flex-col items-center gap-3", className)}
        style={{ minWidth: size }}
      >
        <Skeleton
          className="rounded-full"
          style={{ width: size, height: size }}
        />
        <div className="flex w-full flex-wrap items-center justify-center gap-2">
          {Array.from({ length: maxLegendItems }).map((_, i) => (
            <Skeleton key={i} className="h-3 w-10 rounded" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 md:flex-row-reverse",
        className
      )}
    >
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        {!hasAllocation ? (
          <div
            className="rounded-full border-10 border-muted"
            style={{ width: size, height: size }}
          />
        ) : (
          <div role="img" aria-label={chartAriaLabel} className="size-full">
            {/* Decorative Recharts sectors hardcode role="img" without titles — hide from a11y tree. */}
            <div aria-hidden="true" className="size-full">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <RechartsPie
                    data={slices}
                    dataKey="percent"
                    nameKey="code"
                    innerRadius={innerRadius}
                    outerRadius={outerRadius}
                    paddingAngle={4}
                    cornerRadius={3}
                    stroke="transparent"
                  >
                    {slices.map((slice, idx) => (
                      <Cell
                        style={{ outline: "none" }}
                        key={`${slice.code}-${idx}`}
                        fill={slice.color}
                      />
                    ))}
                  </RechartsPie>
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
            <span className="sr-only">{chartAriaLabel}</span>
          </div>
        )}
      </div>

      {hasAllocation && legendVariant === "rows" && (
        <div className="flex w-full justify-center gap-x-3 gap-y-4 text-xs md:flex-col">
          {slices.map((slice) => (
            <div
              key={slice.code}
              className="flex items-center justify-end gap-1.5"
            >
              <div className="flex flex-1 flex-col text-left leading-tight">
                <span className="text-foreground">{slice.code}</span>
                <span className="text-[11px] text-muted-foreground">
                  {formatSlicePercent(slice.percent)}
                </span>
              </div>
              <span
                className="size-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: slice.color }}
              />
            </div>
          ))}
        </div>
      )}

      {hasAllocation && legendVariant === "compact" && (
        <div className="flex w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {slices.map((slice) => (
            <span key={slice.code} className="flex items-center gap-1">
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: slice.color }}
              />
              <span className="text-foreground">{slice.code}</span>
              <span>{formatSlicePercent(slice.percent)}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
