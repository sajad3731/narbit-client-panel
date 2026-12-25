"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";

import {
  getUiElementsListUiElementsQueryKey,
  type UIComponentType,
  useUiElementsListUiElements,
} from "@narbit/data";
import { BannerSkeleton, useTheme } from "@narbit/uikit";
import { BannerCard } from "./banner-carousel-card";

const MOBILE_BREAKPOINT = 640;
type UiElementDeviceType = "MOBILE" | "DESKTOP";
type UiElementColorType = "LIGHT" | "DARK";

function subscribeMounted() {
  return () => {};
}

function getClientMountedSnapshot() {
  return true;
}

function getServerMountedSnapshot() {
  return false;
}

const BannerCarouselSwiper = dynamic(() => import("./banner-carousel-swiper"), {
  ssr: false,
  loading: () => <BannerSkeleton slides={2} className="w-full" />,
});

function BannerCarousel({
  uiComponentType,
}: {
  uiComponentType: UIComponentType;
}) {
  const { theme, resolvedTheme } = useTheme();
  const isMounted = useSyncExternalStore(
    subscribeMounted,
    getClientMountedSnapshot,
    getServerMountedSnapshot
  );
  const [deviceType, setDeviceType] = useState<UiElementDeviceType | null>(
    null
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      `(max-width: ${MOBILE_BREAKPOINT - 1}px)`
    );

    const getViewportWidth = () => {
      const visualViewportWidth = window.visualViewport?.width;
      if (typeof visualViewportWidth === "number" && visualViewportWidth > 0) {
        return visualViewportWidth;
      }
      const clientWidth = document.documentElement?.clientWidth;
      if (typeof clientWidth === "number" && clientWidth > 0) {
        return clientWidth;
      }
      return window.innerWidth;
    };

    const resolveDeviceType = () => {
      if (typeof window === "undefined") return;
      const width = getViewportWidth();
      setDeviceType(
        width < MOBILE_BREAKPOINT || mediaQuery.matches ? "MOBILE" : "DESKTOP"
      );
    };

    // Embla-style: avoid sync setState in effect body for the initial snapshot.
    queueMicrotask(resolveDeviceType);
    window.addEventListener("resize", resolveDeviceType);
    window.addEventListener("orientationchange", resolveDeviceType);
    window.visualViewport?.addEventListener("resize", resolveDeviceType);
    mediaQuery.addEventListener("change", resolveDeviceType);

    return () => {
      window.removeEventListener("resize", resolveDeviceType);
      window.removeEventListener("orientationchange", resolveDeviceType);
      window.visualViewport?.removeEventListener("resize", resolveDeviceType);
      mediaQuery.removeEventListener("change", resolveDeviceType);
    };
  }, []);

  const activeTheme = isMounted ? (resolvedTheme ?? theme ?? "light") : "light";
  const colorType: UiElementColorType =
    activeTheme === "dark" ? "DARK" : "LIGHT";

  const uiElementsParams = useMemo(
    () =>
      deviceType
        ? {
            ui_component_type: uiComponentType,
            device_type: deviceType,
            color_type: colorType,
          }
        : undefined,
    [deviceType, colorType, uiComponentType]
  );

  const { data: bannerResponse, isPending: isBannersPending } =
    useUiElementsListUiElements(uiElementsParams, {
      query: {
        queryKey: getUiElementsListUiElementsQueryKey(uiElementsParams),
        enabled: isMounted && Boolean(uiElementsParams),
      },
    });

  const banners = useMemo(() => {
    const items = bannerResponse?.data?.items ?? [];
    if (
      items.length &&
      deviceType === "DESKTOP" &&
      items.length > 2 &&
      items.length < 6
    ) {
      return [...items, items[0], items[1], items[2]];
    }
    return items;
  }, [bannerResponse, deviceType]);

  // Skeleton only while device/query unresolved — never flash skeleton then null.
  const showSkeleton =
    deviceType === null ||
    (Boolean(uiElementsParams) && isBannersPending && banners.length === 0);

  if (showSkeleton) {
    return (
      <BannerSkeleton
        slides={deviceType === "DESKTOP" ? 2 : 1}
        className="w-full"
      />
    );
  }

  if (banners.length === 0) return null;

  // Single banner: skip Swiper chunk entirely.
  if (banners.length === 1) {
    return (
      <div className="w-full">
        <BannerCard banner={banners[0]} />
      </div>
    );
  }

  return <BannerCarouselSwiper banners={banners} deviceType={deviceType} />;
}

export default BannerCarousel;
