"use client";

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
import { RemoteLogoImage } from "../../_components/remote-logo-image";

export interface PopularCoin {
  logo_url: string;
  code: string;
  persian_name: string;
}

interface PopularCoinComponentProps {
  list: PopularCoin[];
  isLoading?: boolean;
  isError?: boolean;
}

const PopularCoinComponent = ({
  list,
  isError = false,
  isLoading = false,
}: PopularCoinComponentProps) => {
  const handleSetApi = useCallback((api: EmblaCarouselType | undefined) => {
    if (!api) return;

    const update = (api: EmblaCarouselType) => {
      const inView = new Set(api.slidesInView());
      api.slideNodes().forEach((node, i) => {
        node.classList.toggle("is-out-of-view", !inView.has(i));
      });
    };

    update(api);
    api.on("slidesInView", update).on("reInit", update);
  }, []);

  if (isLoading || isError) return <Loading />;

  return (
    <div className="relative mx-auto mt-4 w-full max-w-[1040px]">
      <Carousel
        opts={{ dragFree: true, align: "start", direction: "rtl", loop: true }}
        setApi={handleSetApi}
        className="w-full"
      >
        <CarouselContent className="-ml-4">
          {list.map((item) => (
            <CarouselItem
              key={item.code}
              className="basis-auto pl-4 [&.is-out-of-view>a]:opacity-0"
            >
              <Link
                href={`/markets/${item.code.toLowerCase()}`}
                prefetch
                className="relative flex h-[140px] w-[120px] cursor-pointer flex-col items-center overflow-hidden rounded-lg px-6 pt-6 transition-opacity duration-300"
                data-attr="landing-markets-popular-coin-link-go-to-coin-page"
                id={`landing-markets-popular-coin-link-go-to-coin-page-${item.code.toLowerCase()}`}
                data-ph-capture-attribute-asset={item.code}
              >
                <RemoteLogoImage
                  src={item.logo_url}
                  alt={item.code}
                  fallbackText={item.code}
                  size={40}
                  className="h-10 w-10"
                />
                <span className="mt-4 text-xs font-bold text-foreground">
                  {item.persian_name}
                </span>
                <span className="mt-1 text-xs font-medium text-muted-foreground">
                  {item.code}
                </span>
                <Image
                  src={item.logo_url}
                  alt=""
                  aria-hidden
                  width={44}
                  height={44}
                  className="absolute -bottom-8 h-11 w-11 rounded-full blur-[25px]"
                />
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      <div className="pointer-events-none absolute top-0 -left-px z-10 h-full w-10 bg-linear-to-r from-background from-30% to-transparent md:w-28" />
      <div className="pointer-events-none absolute top-0 -right-px z-10 h-full w-10 bg-linear-to-l from-background from-30% to-transparent md:w-28" />
    </div>
  );
};

export default PopularCoinComponent;

const Loading = () => (
  <div className="mx-auto mt-4 flex items-center justify-center gap-x-4 overflow-visible">
    {Array.from({ length: 8 }).map((_, i) => (
      <Skeleton key={i} className="h-[140px] w-[120px] rounded-lg" />
    ))}
  </div>
);
