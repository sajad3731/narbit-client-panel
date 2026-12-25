"use client";

import StatefulText from "./stateful-text";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, FreeMode } from "swiper/modules";

import "swiper/css";
import "swiper/css/free-mode";

import {
  getPricesGetMarketStatsV2QueryKey,
  type MarketStatsItemV2Normalized,
  usePricesGetMarketStatsV2Normalized,
} from "@narbit/data";
import {
  marketStatsParams,
  pickMarketStatsItem,
} from "@/lib/utils/market-stats";
import Image from "next/image";
import { decimalize } from "@narbit/utils";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Skeleton } from "@narbit/uikit";

const USDT_PARAMS = marketStatsParams("USDT");
const TICKER_PARAMS = {
  page: 1,
  page_size: 8,
  sort_field: "highest_price",
} as const;

const PriceBar = () => {
  const router = useRouter();
  const {
    data: usdtMarketStats,
    isError,
    isLoading: isUsdtMarketStatsLoading,
  } = usePricesGetMarketStatsV2Normalized(USDT_PARAMS, {
    query: {
      refetchInterval: 60 * 1 * 1000,
      queryKey: getPricesGetMarketStatsV2QueryKey(USDT_PARAMS),
    },
  });

  const { data: marketStats, isError: isMarketStatsError } =
    usePricesGetMarketStatsV2Normalized(TICKER_PARAMS, {
      query: {
        refetchInterval: 60 * 1 * 1000,
        queryKey: getPricesGetMarketStatsV2QueryKey(TICKER_PARAMS),
      },
    });

  const navigateCoinPage = (code: string) => {
    router.push(`/markets/${code.toLowerCase()}`);
  };

  const usdtInfo = pickMarketStatsItem(usdtMarketStats?.data, "USDT");

  if (isMarketStatsError) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 z-20 hidden h-10 w-full items-center border-t border-muted bg-background lg:flex">
      <div className="relative z-2 h-full w-[243px] shrink-0">
        <Shape1 />
        <Link
          href={`/markets/usdt`}
          className="relative z-2 flex h-full w-full cursor-pointer items-center justify-center gap-x-2"
        >
          <Image
            src={"/assets/images/coin/usdt.png"}
            alt="usdt-logo"
            width={24}
            height={24}
            className="h-6 w-6"
          />
          <div className="text-xs font-medium text-background">تتر</div>
          {isUsdtMarketStatsLoading ? (
            <Skeleton className="h-4 w-6 rounded-full" />
          ) : (
            <StatefulText
              className="text-xs font-normal text-background"
              showPlusIcon
              isPercentage
            >
              {decimalize(usdtInfo?.change_24h).toDP(2).toFixed()}
            </StatefulText>
          )}
          {isUsdtMarketStatsLoading ? (
            <Skeleton className="h-4 w-8 rounded-full" />
          ) : (
            <StatefulText className="text-xs font-medium text-background">
              {decimalize(usdtInfo?.price_in_irt).toFixed(0)}
            </StatefulText>
          )}
          <div className="text-xs font-medium text-background">تومان</div>
        </Link>
      </div>
      {!decimalize(usdtInfo?.volume_24h_usd).isZero() && (
        <div className="relative z-2 h-full w-[268px] shrink-0 translate-x-6.5">
          <Shape2 />
          <div className="relative z-2 flex h-full w-full items-center justify-center gap-x-2">
            <div className="text-xs font-medium text-foreground">
              حجم ۲۴ ساعت:
            </div>
            <StatefulText className="text-xs font-medium text-foreground">
              {decimalize(usdtInfo?.volume_24h_usd).toFixed(0)}
            </StatefulText>
            <div className="text-xs font-medium text-foreground">دلار</div>
          </div>
        </div>
      )}
      <div
        className={`w-[calc(100%-473px)] ${decimalize(usdtInfo?.volume_24h_usd).isZero() ? "w-[calc(100%-205px)]!" : ""} relative z-1 h-full shrink-0 translate-x-10 overflow-hidden`}
      >
        {!isError && marketStats && (
          <Swiper
            modules={[Autoplay, FreeMode]}
            dir="rtl"
            slidesPerView="auto"
            spaceBetween={72}
            loop
            watchOverflow={false}
            allowTouchMove={false}
            speed={7000}
            autoplay={{
              delay: 1,
              disableOnInteraction: false,
              pauseOnMouseEnter: false,
            }}
            freeMode={{
              enabled: true,
              momentum: false,
            }}
            observer={true}
            observeParents={true}
            observeSlideChildren={true}
            onSwiper={(swiper) => {
              requestAnimationFrame(() => {
                if (swiper) {
                  swiper.update();
                  swiper.autoplay?.start();
                }
              });
            }}
            className="h-full [&_.swiper-wrapper]:ease-linear!"
          >
            {marketStats?.data.usdt_items.map((item) => (
              <SwiperSlide key={item.currency.code} className="w-auto!">
                <CoinPriceCard
                  info={item}
                  navigateCoinPage={navigateCoinPage}
                />
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </div>
    </div>
  );
};

export default PriceBar;

const Shape1 = () => {
  return (
    <svg
      width="243"
      height="40"
      viewBox="0 0 243 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="absolute top-0 right-0 z-1"
    >
      <path d="M24.5845 0H242.534V40H0L24.5845 0Z" fill="#50AF95" />
    </svg>
  );
};

const Shape2 = () => {
  return (
    <svg
      width="268"
      height="40"
      viewBox="0 0 268 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="absolute top-0 right-0 z-1"
    >
      <path
        d="M24.5845 0H267.13L242.534 40H0L24.5845 0Z"
        className="fill-muted"
      />
    </svg>
  );
};

const CoinPriceCard = ({
  info,
  navigateCoinPage,
}: {
  info: MarketStatsItemV2Normalized;
  navigateCoinPage: (code: string) => void;
}) => {
  return (
    <div
      className="flex h-full cursor-pointer items-center gap-x-2 px-10"
      onPointerDownCapture={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        navigateCoinPage(info.currency.code);
      }}
    >
      {info.currency.logo_url && (
        <Image
          src={info.currency.logo_url}
          width={24}
          height={24}
          alt="coin-logo"
        />
      )}
      <div className="text-xs font-medium text-foreground">
        {info.currency.persian_name}
      </div>
      <StatefulText
        className="text-xs font-normal text-foreground"
        showPlusIcon
        isPercentage
        isColorful
      >
        {decimalize(info.change_24h).toDP(2).toFixed()}
      </StatefulText>
      <StatefulText className="text-xs font-medium text-foreground">
        {decimalize(info.price_in_usdt).toFixed()}
      </StatefulText>
      <div className="text-xs font-medium text-muted-foreground">USDT</div>
    </div>
  );
};
