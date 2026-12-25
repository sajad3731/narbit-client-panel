"use client";

import { type Dictionary } from "@narbit/i18n";
import React, { useEffect, useState } from "react";
import StatefulText from "../../_components/stateful-text";
import { useIsMobile } from "@/lib/hooks/useIsMobile";
import { Area, AreaChart, ResponsiveContainer, YAxis } from "recharts";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  Skeleton,
} from "@narbit/uikit";
import Link from "next/link";
import {
  type CandleDataPointDTO,
  type CoinMarketSummaryNormalized,
  useContentGetCoinMarketSummaryNormalized,
} from "@narbit/data";
import { decimalize } from "@narbit/utils";
import { RemoteLogoImage } from "../../_components/remote-logo-image";
import { AnnoyedIcon } from "lucide-react";

interface CoinCardsSectionProps {
  dictionary: Dictionary;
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
      return "#99999";
  }
};

const CoinCardsSection = ({ dictionary }: CoinCardsSectionProps) => {
  const isMobile = useIsMobile();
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
      {isUsdtCoinMarketSummaryLoading ||
      isBtcCoinMarketSummaryLoading ||
      isPaxgCoinMarketSummaryLoading ||
      list.length === 0 ? (
        <Loading isMobile={isMobile} />
      ) : (
        <>
          {isMobile ? (
            <CoinCardsMobile dictionary={dictionary} list={list} />
          ) : (
            <CoinCardsDesktop dictionary={dictionary} list={list} />
          )}
        </>
      )}
    </>
  );
};

export default CoinCardsSection;

const CoinCardsDesktop = ({
  dictionary,
  list,
}: {
  dictionary: Dictionary;
  list: CoinMarketSummaryNormalized[];
}) => {
  return (
    <section className="w-full bg-background px-4 py-10">
      <div className="mx-auto w-full max-w-[880px]">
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
                sparkline={item.sparkline}
                dictionary={dictionary}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const CoinCardsMobile = ({
  dictionary,
  list,
}: {
  dictionary: Dictionary;
  list: CoinMarketSummaryNormalized[];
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
    <div className="w-full bg-primary-foreground px-4 py-10">
      <Carousel
        dir={"rtl"}
        className="w-full"
        opts={{
          direction: "rtl",
        }}
        setApi={setApi}
      >
        <CarouselContent>
          {list.map((item) => (
            <CarouselItem key={item.currency.code}>
              <CoinCard
                color={findColor(item.currency.code)}
                logoPath={item.currency.logo_url}
                code={item.currency.code}
                persianName={item.currency.persian_name}
                priceInUsdt={item.price_in_usdt}
                priceInTmn={item.price_in_irt}
                changeInUsdt={decimalize(item.change_24h).toDP(2).toFixed()}
                sparkline={item.sparkline}
                dictionary={dictionary}
              />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
      <div className="mt-4 flex w-full items-center justify-center gap-x-1">
        {[1, 2, 3].map((item) => (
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
  dictionary: Dictionary;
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
  dictionary,
  sparkline,
}: CoinCardProps) => {
  const t = dictionary.general as {
    usdt: string;
    tmn: string;
    days: string;
  };

  const chartData = sparkline.map((item) => {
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
      href={`/markets/${code.toLowerCase()}`}
      prefetch
      className="relative flex h-[190px] w-full cursor-pointer! flex-col items-center overflow-hidden rounded-3xl"
      data-attr="landing-markets-coin-card-link-go-to-coin-page"
      id={`landing-markets-coin-card-link-go-to-coin-page-${code.toLowerCase()}`}
      data-ph-capture-attribute-asset={code}
    >
      {/* bg-color */}
      <div
        className="absolute -bottom-10 z-1 h-full w-full rounded-t-full opacity-80 blur-[100px]"
        style={{ backgroundColor: color }}
      ></div>
      {/* content */}
      <div className="flex w-full items-center justify-between p-4">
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
              {changeInUsdt}
            </StatefulText>
            <div className="flex items-center gap-x-1">
              <StatefulText className="text-sm font-bold text-foreground">
                {priceInUsdt}
              </StatefulText>
              <span className="text-sm font-bold text-foreground">
                {t.usdt}
              </span>
            </div>
          </div>
          <div className="mt-1 flex items-center gap-x-2">
            {/* <StatefulText
              isColorful
              isPercentage
              showPlusIcon
              className="text-xs"
            >
              {changeInTmn}
            </StatefulText> */}
            <div className="flex items-center gap-x-1">
              <StatefulText className="text-xs font-medium text-foreground">
                {priceInTmn}
              </StatefulText>
              <span className="text-xs font-medium text-foreground">
                {t.tmn}
              </span>
            </div>
          </div>
        </div>
      </div>
      {/* chart */}
      {code !== "USDT" ? (
        <div className="relative z-2 w-full flex-1">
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
      <span className="absolute bottom-5 left-5 z-3 text-xs font-medium text-muted-foreground">
        7 {t.days}
      </span>
    </Link>
  );
};

// Mirrors the wrappers of CoinCardsDesktop / CoinCardsMobile so the skeleton
// occupies the same box.
const Loading = ({ isMobile }: { isMobile: boolean }) => {
  if (isMobile) {
    return (
      <div className="w-full bg-primary-foreground px-4 py-10">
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
    <section className="w-full bg-background px-4 py-10">
      <div className="mx-auto w-full max-w-[880px]">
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
