"use client";

import ApiError from "@/components/api-error/ApiError";
import { useContentGetPopularCurrencies } from "@narbit/data";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  Skeleton,
  type EmblaCarouselType,
} from "@narbit/uikit";
import Image from "next/image";
import Link from "next/link";
import { useCallback } from "react";
import { RemoteLogoImage } from "@/components/remote-logo-image";

const TOTAL = 12;

const PopularCoinSection = () => {
  const {
    data: popularCurrencies,
    isLoading,
    isError,
    refetch,
  } = useContentGetPopularCurrencies({ limit: TOTAL });

  const handleSetApi = useCallback((api: EmblaCarouselType | undefined) => {
    if (!api) return;

    const update = (api: EmblaCarouselType) => {
      const inView = new Set(api.slidesInView());
      api.slideNodes().forEach((node, i) => {
        if (inView.has(i)) {
          node.classList.remove("is-out-of-view");
        } else {
          node.classList.add("is-out-of-view");
        }
      });
    };

    update(api);
    api.on("slidesInView", update);
  }, []);

  return (
    <section className="flex w-full flex-col items-center py-10 md:px-4">
      <h2 className="text-base font-bold text-foreground">ارزهای محبوب</h2>

      {isError ? (
        <div className="w-full px-4 md:px-0">
          <div className="mx-auto mt-4 flex w-full max-w-[1040px] items-center justify-center rounded-lg border border-border py-8">
            <ApiError retryFunction={() => refetch()} />
          </div>
        </div>
      ) : isLoading ? (
        <Loading />
      ) : (
        <div className="relative mx-auto mt-4 w-full max-w-[1040px]">
          <Carousel
            opts={{ dragFree: true, align: "start", direction: "rtl" }}
            setApi={handleSetApi}
            className="w-full"
          >
            <CarouselContent className="-ml-4">
              {popularCurrencies?.data.currencies?.map((item) => (
                <CarouselItem
                  key={item.currency.code}
                  className="basis-auto pl-4 [&.is-out-of-view>a]:opacity-0"
                >
                  <Link
                    href={`/trade?base=${item.currency.code}&quote=${
                      item.currency.code === "USDT" ? "IRR" : "USDT"
                    }`}
                    className="relative flex h-[140px] w-[120px] cursor-pointer flex-col items-center overflow-hidden rounded-lg bg-background px-6 pt-6 transition-opacity duration-300"
                    data-attr="markets-popular-coin-link-trade-asset"
                    id={`markets-popular-coin-link-trade-asset-${item.currency.code.toLowerCase()}`}
                    data-ph-capture-attribute-asset={item.currency.code}
                  >
                    <RemoteLogoImage
                      src={item.currency.logo_url}
                      alt={item.currency.code}
                      fallbackText={item.currency.code}
                      size={40}
                      className="h-10 w-10"
                    />
                    <span className="mt-4 text-xs font-bold text-foreground">
                      {item.currency.persian_name}
                    </span>
                    <span className="mt-1 text-xs font-medium text-muted-foreground">
                      {item.currency.code}
                    </span>
                    <Image
                      src={item.currency.logo_url}
                      alt=""
                      aria-hidden
                      width={40}
                      height={40}
                      className="absolute -bottom-8 h-10 w-10 rounded-full blur-[20px]"
                    />
                  </Link>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>

          <div className="pointer-events-none absolute top-0 -left-px z-10 h-full w-10 bg-gradient-to-r from-background from-30% to-transparent md:w-28 md:from-primary-foreground" />
          <div className="pointer-events-none absolute top-0 -right-px z-10 h-full w-10 bg-gradient-to-l from-background from-30% to-transparent md:w-28 md:from-primary-foreground" />
        </div>
      )}
    </section>
  );
};

export default PopularCoinSection;

const Loading = () => (
  <div className="hide-scroll mt-4 flex items-center justify-center gap-x-4 overflow-x-auto">
    {Array.from({ length: 8 }).map((_, i) => (
      <Skeleton key={i} className="h-[140px] w-[120px] shrink-0 rounded-lg" />
    ))}
  </div>
);
