"use client";
import React, { useEffect, useState } from "react";

import {
  Area,
  AreaChart,
  ResponsiveContainer,
  YAxis,
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  Skeleton,
} from "@narbit/uikit";
import Link from "next/link";
import StatefulText from "@/components/stateful-text/StatefulText";
import { useFeatureDisabled } from "@/lib/features";
import {
  type CandleDataPointDTO,
  type CoinMarketSummaryNormalized,
  useContentGetCoinMarketSummaryNormalized,
} from "@narbit/data";
import { decimalize } from "@narbit/utils";
import { RemoteLogoImage } from "@/components/remote-logo-image";
import { AnnoyedIcon } from "lucide-react";

interface CoinCardsSectionProps {
  isMobile?: boolean;
  className?: {
    desktop?: string;
    innerDesktop?: string;
    mobile?: string;
  };
}

const findColor = (code: string): string => {
  switch (code) {
    case "USDT":
      return "#50AF95";
    case "PAXG":
      return "#EDE70A";
    case "BTC":
      return "#F7931A";
    default:
      return "#999999";
  }
};

const CoinCardsSection = ({
  isMobile = false,
  className,
}: CoinCardsSectionProps) => {
  const {
    data: UsdtCoinMarketSummary,
    isLoading: isUsdtCoinMarketSummaryLoading,
  } = useContentGetCoinMarketSummaryNormalized("USDT", {
    days: 7,
    quote_currency_type: "IRR",
  });
  const {
    data: BtcCoinMarketSummary,
    isLoading: isBtcCoinMarketSummaryLoading,
  } = useContentGetCoinMarketSummaryNormalized("BTC", {
    days: 7,
  });
  const {
    data: PaxgCoinMarketSummary,
    isLoading: isPaxgCoinMarketSummaryLoading,
  } = useContentGetCoinMarketSummaryNormalized("PAXG", { days: 7 });

  const list: CoinMarketSummaryNormalized[] = [
    ...(UsdtCoinMarketSummary?.data ? [UsdtCoinMarketSummary.data] : []),
    ...(BtcCoinMarketSummary?.data ? [BtcCoinMarketSummary.data] : []),
    ...(PaxgCoinMarketSummary?.data ? [PaxgCoinMarketSummary.data] : []),
  ];

  return (
    <>
      {isBtcCoinMarketSummaryLoading ||
      isPaxgCoinMarketSummaryLoading ||
      isUsdtCoinMarketSummaryLoading ||
      list.length === 0 ? (
        <Loading isMobile={isMobile} className={className} />
      ) : (
        <>
          {isMobile ? (
            <CoinCardsMobile list={list} className={className?.mobile} />
          ) : (
            <CoinCardsDesktop
              list={list}
              className={className?.desktop}
              innerContainerClassName={className?.innerDesktop}
            />
          )}
        </>
      )}
    </>
  );
};

export default CoinCardsSection;

const CoinCardsDesktop = ({
  list,
  className,
  innerContainerClassName,
}: {
  list: CoinMarketSummaryNormalized[];
  className?: string;
  innerContainerClassName: string | undefined;
}) => {
  return (
    <section className={`w-full px-4 py-10 ${className}`}>
      <div
        className={`mx-auto w-full max-w-[880px] ${innerContainerClassName}`}
      >
        <div className="flex w-full items-center gap-x-4">
          {list.map((item) => (
            <div key={item.currency.code} className="flex-1">
              <CoinCard
                color={findColor(item.currency.code)}
                logoPath={item.currency.logo_url}
                code={item.currency.code}
                persianName={item.currency.persian_name}
                priceInUsdt={item.price_in_usdt}
                priceInTmn={item.price_in_irt}
                changeInUsdt={decimalize(item.change_24h).toDP(2).toFixed()}
                changeInTmn={""}
                sparkline={item.sparkline}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const CoinCardsMobile = ({
  list,
  className,
}: {
  list: CoinMarketSummaryNormalized[];
  className?: string;
}) => {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) {
      return;
    }
    const onSelect = () => {
      setCurrent(api.selectedScrollSnap() + 1);
    };
    api.on("select", onSelect);
    queueMicrotask(onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  return (
    <div className={`w-full px-4 py-0 ${className}`}>
      <Carousel
        dir="rtl"
        className="w-full"
        opts={{
          direction: "rtl",
        }}
        setApi={setApi}
      >
        <CarouselContent>
          {list.map((item) => (
            <CarouselItem key={item.currency.code} className="w-full!">
              <CoinCard
                color={findColor(item.currency.code)}
                logoPath={item.currency.logo_url}
                code={item.currency.code}
                persianName={item.currency.persian_name}
                priceInUsdt={item.price_in_usdt}
                priceInTmn={item.price_in_irt}
                changeInUsdt={decimalize(item.change_24h).toDP(2).toFixed()}
                changeInTmn={""}
                sparkline={item.sparkline}
              />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
      <div className="mt-4 flex w-full items-center justify-center gap-x-1">
        {[1, 2, 3]
          .filter((item) => item <= list.length)
          .map((item) => (
            <div
              key={item}
              className={`h-1.5 w-1.5 rounded-full ${current === item ? "bg-muted-foreground" : "bg-input"}`}
            ></div>
          ))}
      </div>
    </div>
  );
};

interface CoinCardProps {
  color: string;
  logoPath: string;
  persianName: string;
  code: string;
  priceInUsdt: string;
  priceInTmn: string;
  changeInUsdt: string;
  changeInTmn: string;
  sparkline: CandleDataPointDTO[];
}

const CoinCard = ({
  color,
  logoPath,
  code,
  persianName,
  priceInUsdt,
  priceInTmn,
  changeInUsdt,
  sparkline,
}: CoinCardProps) => {
  // WALLET_PNL gates the 24h change % and the price sparkline (empty when
  // disabled); CURRENCY_PRICE gates the quoted prices.
  const { isGated: pnlGated } = useFeatureDisabled("WALLET_PNL");
  const { isGated: priceGated } = useFeatureDisabled("CURRENCY_PRICE");

  const chartData = pnlGated
    ? []
    : sparkline.map((item) => {
        return {
          name: code,
          value: decimalize(item.close).toNumber(),
        };
      });

  const values = chartData.map((d) => d.value);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const padding = (maxValue - minValue) * 0.5;

  return (
    <Link
      href={`/trade?base=${code}&quote=${code === "USDT" ? "IRR" : "USDT"}`}
      data-attr="markets-coin-card-link-trade-asset"
      id={`markets-coin-card-link-trade-asset-${code.toLowerCase()}`}
      data-ph-capture-attribute-asset={code}
      className="relative isolate flex h-[190px] w-full cursor-pointer! flex-col items-center overflow-hidden rounded-3xl mask-[linear-gradient(#000_0_0)] [-webkit-mask-image:linear-gradient(#000_0_0)] [clip-path:inset(0_round_1.5rem)]"
      style={{
        background: `${color}4D`,
      }}
    >
      {/* bg-color */}
      <div
        className="absolute -bottom-10 z-1 h-full w-full rounded-t-full opacity-80 blur-[100px]"
        style={{ backgroundColor: color }}
      ></div>
      {/* content */}
      <div className="relative z-10 flex w-full items-center justify-between p-4">
        <div className="flex items-center gap-x-2">
          <RemoteLogoImage
            src={logoPath}
            alt={code}
            fallbackText={code}
            size={24}
            className="h-6 w-6"
          />
          <div className="flex flex-col">
            <span className="text-xs font-bold text-foreground">
              {persianName}
            </span>
            <span className="mt-1.5 translate-y-0.5! text-xs font-medium text-muted-foreground">
              {code}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <div className="flex items-center gap-x-2">
            <StatefulText
              isColorful
              isPercentage
              showPlusIcon
              className="text-xs"
            >
              {pnlGated ? undefined : changeInUsdt}
            </StatefulText>
            <div className="flex items-center gap-x-1">
              <StatefulText className="text-sm font-bold text-foreground">
                {priceGated ? undefined : priceInUsdt}
              </StatefulText>
              <span className="text-sm font-bold text-foreground">تتر</span>
            </div>
          </div>
          <div className="mt-1 flex items-center gap-x-2">
            <div className="flex items-center gap-x-1">
              <StatefulText className="text-xs font-medium text-foreground">
                {priceGated ? undefined : priceInTmn}
              </StatefulText>
              <span className="text-xs font-medium text-foreground">تومان</span>
            </div>
          </div>
        </div>
      </div>
      {/* chart */}
      {code !== "USDT" ? (
        <div className="relative z-10 w-full flex-1">
          <ResponsiveContainer
            width="100%"
            height="100%"
            className="cursor-pointer!"
          >
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 0, left: 0, bottom: 0 }}
              className="cursor-pointer!"
            >
              <YAxis
                domain={[minValue - padding, maxValue + padding]}
                hide={true}
              />
              <Area
                type="bump"
                dataKey="value"
                stroke={color}
                strokeWidth={2}
                fill={color}
                fillOpacity={0.18}
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="relative z-2 mt-2 flex w-full flex-1 flex-col items-center gap-2">
          {/* این مورد تایید فرانت نیست ولی چاره ای جز اطاعت از اقای مجید یوسف پور نداریم */}
          <AnnoyedIcon className="h-6 w-6 text-[#50AF95]" />
          <p className="text-xs font-medium text-[#50AF95]">
            به دستور بانک مرکزی نمودار نمایش داده نمی‌شود.‍‍
          </p>
        </div>
      )}
      {/* label */}
      <span className="absolute bottom-5 left-5 z-20 text-xs font-medium text-muted-foreground">
        7 روز
      </span>
    </Link>
  );
};

// Mirrors the wrappers of CoinCardsDesktop / CoinCardsMobile (including the
// caller's className overrides) so the skeleton occupies the same box.
const Loading = ({
  isMobile,
  className,
}: {
  isMobile: boolean;
  className?: CoinCardsSectionProps["className"];
}) => {
  if (isMobile) {
    return (
      <div className={`w-full px-4 py-0 ${className?.mobile}`}>
        <CoinCardSkeleton />
        <div className="mt-4 flex w-full items-center justify-center gap-x-1">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-1.5 w-1.5 rounded-full bg-input" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <section className={`w-full px-4 py-10 ${className?.desktop}`}>
      <div
        className={`mx-auto w-full max-w-[880px] ${className?.innerDesktop}`}
      >
        <div className="flex w-full items-center gap-x-4">
          {[1, 2, 3].map((item) => (
            <div key={item} className="flex-1">
              <CoinCardSkeleton />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const CoinCardSkeleton = () => {
  return (
    <div
      role="status"
      aria-busy
      className="flex h-[190px] w-full flex-col overflow-hidden rounded-3xl bg-muted/50"
    >
      {/* content */}
      <div className="flex w-full items-center justify-between p-4">
        <div className="flex items-center gap-x-2">
          <Skeleton announce={false} className="h-6 w-6 rounded-full" />
          <div className="flex flex-col gap-y-2">
            <Skeleton announce={false} className="h-3 w-14" />
            <Skeleton announce={false} className="h-3 w-8" />
          </div>
        </div>
        <div className="flex flex-col items-end gap-y-2">
          <Skeleton announce={false} className="h-4 w-28" />
          <Skeleton announce={false} className="h-3 w-20" />
        </div>
      </div>
      {/* chart */}
      <Skeleton announce={false} className="mx-4 mb-4 flex-1 rounded-2xl" />
    </div>
  );
};
