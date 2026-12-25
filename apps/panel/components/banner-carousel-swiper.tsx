"use client";

import { useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";

import "swiper/css";
import "swiper/css/pagination";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { UIElementOutputDTOV1 } from "@narbit/data";
import { Button } from "@narbit/uikit";
import { BannerCard } from "./banner-carousel-card";

type UiElementDeviceType = "MOBILE" | "DESKTOP";

export function BannerCarouselSwiper({
  banners,
  deviceType,
}: {
  banners: UIElementOutputDTOV1[];
  deviceType: UiElementDeviceType;
}) {
  const swiperRef = useRef<SwiperType | null>(null);
  const count = banners.length;

  const swiperConfig =
    count === 2
      ? {
          slidesPerView: deviceType === "MOBILE" ? 1 : (2 as const),
          centeredSlides: false,
          spaceBetween: 12,
        }
      : {
          slidesPerView: deviceType === "MOBILE" ? 1 : 2.2,
          centeredSlides: true,
          spaceBetween: 12,
        };

  const showPagination = deviceType === "MOBILE" && count > 1;

  return (
    <div className="relative h-fit w-full">
      <div className={count >= 3 ? "overflow-hidden" : undefined}>
        <Swiper
          modules={showPagination ? [Pagination] : []}
          pagination={showPagination ? { clickable: true } : undefined}
          slidesPerView={swiperConfig.slidesPerView}
          centeredSlides={swiperConfig.centeredSlides}
          spaceBetween={swiperConfig.spaceBetween}
          loop={count >= 3 && deviceType === "DESKTOP"}
          dir="rtl"
          className="dashboard-banner-swiper"
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
        >
          {banners.map((banner, index) => (
            <SwiperSlide key={`${banner.ui_element_uuid}-${index}`}>
              <BannerCard banner={banner} />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
      {count >= 3 && (
        <>
          <div className="absolute top-0 right-0 z-2 hidden h-full w-[100px] items-center bg-linear-to-r from-transparent to-primary-foreground pr-2 lg:flex">
            <Button
              onClick={() => swiperRef.current?.slideNext()}
              aria-label="Previous banner"
              data-attr="home-banner-carousel-btn-go-to-next-banner"
              id="home-banner-carousel-btn-go-to-next-banner"
              className="flex size-10 items-center justify-center rounded-full bg-accent/50 text-foreground transition-colors hover:bg-muted"
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
          <div className="absolute top-0 left-0 z-2 hidden h-full w-[100px] items-center justify-end bg-linear-to-l from-transparent to-primary-foreground pl-2 lg:flex">
            <Button
              onClick={() => swiperRef.current?.slidePrev()}
              aria-label="Next banner"
              data-attr="home-banner-carousel-btn-go-to-previous-banner"
              id="home-banner-carousel-btn-go-to-previous-banner"
              className="flex size-10 items-center justify-center rounded-full bg-accent/50 text-foreground transition-colors hover:bg-muted"
            >
              <ChevronLeft className="size-4" />
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

export default BannerCarouselSwiper;
