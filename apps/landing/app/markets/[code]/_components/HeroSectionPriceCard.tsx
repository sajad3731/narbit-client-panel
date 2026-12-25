"use client";

import StatefulText from "@/app/_components/stateful-text";
import { interpolate } from "@/i18n";
import {
  getPricesGetMarketStatsV2QueryKey,
  usePricesGetMarketStatsV2Normalized,
  type MarketStatsItemV2Normalized,
} from "@narbit/data";
import {
  CircularProgress,
  Skeleton,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@narbit/uikit";
import { Info } from "lucide-react";
import { decimalize } from "@narbit/utils";
import {
  marketStatsParams,
  pickMarketStatsItem,
} from "@/lib/utils/market-stats";
import { useEffect, useState } from "react";

/** Matches the query's `refetchInterval` below. */
const REFRESH_INTERVAL_MS = 30 * 1000;

const PRICE_INFO_TEXT =
  "این قیمت، قیمت پایه است و به صورت تقریبی نمایش داده می‌شود. از این جهت قیمت خرید و فروش ممکن است کمی متفاوت باشد.";

interface Props {
  code: string;
  t: {
    breadcrumb: {
      item1: string;
      item2: string;
    };
    title: string;
    description: string;
    lastPrice: string;
    refreshTime: string;
  };
  g: {
    usdt: string;
    tmn: string;
    days: string;
  };
  /**
   * Server-rendered snapshot from the cached `getMarketStats`.
   *
   * Without it this card rendered a skeleton until the query resolved, so the
   * price was never part of the HTML — and neither was the coin name in the
   * "last price" label. Used only until the query lands; the 30s refetch below
   * still owns freshness from then on.
   */
  initialInfo?: MarketStatsItemV2Normalized;
}

const HeroSectionPriceCard = ({ code, t, g, initialInfo }: Props) => {
  const params = marketStatsParams(code);
  const {
    data: marketStats,
    isLoading,
    dataUpdatedAt,
  } = usePricesGetMarketStatsV2Normalized(params, {
    query: {
      queryKey: getPricesGetMarketStatsV2QueryKey(params),
      refetchInterval: REFRESH_INTERVAL_MS,
      refetchIntervalInBackground: false,
      enabled: Boolean(code),
    },
  });

  const progress = useRefreshProgress(dataUpdatedAt);
  const [isPriceInfoOpen, setIsPriceInfoOpen] = useState(false);

  const info = pickMarketStatsItem(marketStats?.data, code) ?? initialInfo;

  // Only a card with nothing to show falls back to skeletons. With a server
  // snapshot in hand the first paint — and the HTML a crawler reads — already
  // carries the price.
  const showSkeletons = isLoading && !info;

  return (
    <div className="mt-8 flex items-center justify-between rounded-lg bg-background/70 p-4 lg:max-w-[480px]">
      <div>
        <TooltipProvider delayDuration={100}>
          <Tooltip open={isPriceInfoOpen} onOpenChange={setIsPriceInfoOpen}>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => setIsPriceInfoOpen((v) => !v)}
                className="flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
                aria-label={PRICE_INFO_TEXT}
                data-attr="landing-coin-hero-last-price-info-tooltip"
                id="landing-coin-hero-last-price-info-tooltip"
              >
                {interpolate(t?.lastPrice, {
                  coinName: info?.currency.persian_name ?? "",
                })}
                <Info className="size-3.5" aria-hidden />
              </button>
            </TooltipTrigger>
            <TooltipContent
              side="top"
              dir="rtl"
              className="max-w-72 text-xs leading-5"
            >
              {PRICE_INFO_TEXT}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        {showSkeletons ? (
          <Skeleton className="h-6 w-20 rounded-full" />
        ) : (
          <div className="mt-1.5 flex items-center gap-x-1">
            <StatefulText className="text-base font-bold text-foreground">
              {decimalize(info?.price_in_usdt).lessThan(0.01)
                ? decimalize(info?.price_in_usdt).toDP(8).toFixed()
                : decimalize(info?.price_in_usdt).toDP(2).toFixed()}
            </StatefulText>
            <span className="text-xs font-medium text-muted-foreground">
              {g.usdt}
            </span>
          </div>
        )}
        {showSkeletons ? (
          <Skeleton className="mt-1.5 h-5 w-28 rounded-full" />
        ) : (
          <div className="mt-1.5 flex items-center gap-x-1">
            <StatefulText className="text-sm font-medium text-foreground">
              {decimalize(info?.price_in_irt).greaterThan(1)
                ? decimalize(info?.price_in_irt).toFixed(0)
                : info?.price_in_irt}
            </StatefulText>
            <span className="text-xs font-medium text-muted-foreground">
              {g.tmn}
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-col items-end">
        {showSkeletons ? (
          <Skeleton className="h-6.5 w-14 rounded-full" />
        ) : (
          <StatefulText
            className={`text-xl font-bold`}
            isColorful
            isPercentage
            showPlusIcon
          >
            {decimalize(info?.change_24h).toDP(2).toFixed()}
          </StatefulText>
        )}
        <div className="mt-1.5 flex items-center gap-x-1.5">
          <CircularProgress
            value={progress}
            size={14}
            strokeWidth={2}
            duration={1000}
            easing="linear"
            showLabel={false}
            progressClassName="stroke-muted-foreground"
            aria-hidden
          />
          <span className="text-xs font-medium text-muted-foreground">
            {t.refreshTime}
          </span>
        </div>
      </div>
    </div>
  );
};

export default HeroSectionPriceCard;

/**
 * 0–100 fill for the ring beside the refresh label: how far through the current
 * 30s window we are, reset every time the query lands fresh data.
 *
 * Driven off `dataUpdatedAt` rather than a free-running interval so the ring
 * tracks the actual refetch instead of drifting away from it — a refetch that
 * is late (tab backgrounded, slow request) restarts the ring when the data
 * really arrives.
 */
function useRefreshProgress(dataUpdatedAt: number): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!dataUpdatedAt) return;

    const tick = () => {
      const elapsed = Date.now() - dataUpdatedAt;
      setProgress(Math.min(100, (elapsed / REFRESH_INTERVAL_MS) * 100));
    };

    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [dataUpdatedAt]);

  return progress;
}
