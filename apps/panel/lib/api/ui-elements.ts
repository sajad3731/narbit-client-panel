"use client";

/**
 * Shared UI-element (banner) query.
 *
 * The banner image is the dashboard LCP element, and its URL only exists once
 * `/ui-elements` has answered — so every millisecond spent before that request
 * is dispatched lands directly in LCP's "resource load delay". Two things used
 * to sit in front of it:
 *
 *   1. an `isMounted` effect plus a `deviceType` effect, costing two extra
 *      render passes before the query was even enabled, and
 *   2. the `ssr:false` banner chunk, which is only requested after the auth
 *      gate renders its children.
 *
 * Both are gone: device type and color scheme are resolved synchronously here
 * (this module is client-only, and next-themes' blocking script has already
 * stamped the theme class on <html> by hydration), and `BannerPrefetch` mounts
 * outside the auth gate so the request is in flight while the rest of the app
 * hydrates. By the time the carousel chunk loads the response is usually in
 * the query cache and the <img> src is set on its first render.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getUiElementsListUiElementsQueryKey,
  type UIComponentType,
  useUiElementsListUiElements,
} from "@narbit/data";

const MOBILE_BREAKPOINT = 640;

export type UiElementDeviceType = "MOBILE" | "DESKTOP";
export type UiElementColorType = "LIGHT" | "DARK";

/** Widest reading of the viewport, matching the old carousel behavior. */
function readViewportWidth(): number {
  const visual = window.visualViewport?.width;
  if (typeof visual === "number" && visual > 0) return visual;
  const client = document.documentElement?.clientWidth;
  if (typeof client === "number" && client > 0) return client;
  return window.innerWidth;
}

function readDeviceType(): UiElementDeviceType {
  if (typeof window === "undefined") return "DESKTOP";
  return readViewportWidth() < MOBILE_BREAKPOINT ? "MOBILE" : "DESKTOP";
}

/**
 * Read the active theme off <html> rather than from next-themes state.
 * `resolvedTheme` is undefined on the first render of a freshly mounted tree,
 * which would fire the query with the wrong `color_type` and then refire —
 * two round trips on the LCP path. The class is set by next-themes' own
 * blocking script, so the DOM is authoritative and available synchronously.
 */
function readColorType(): UiElementColorType {
  if (typeof document === "undefined") return "LIGHT";
  return document.documentElement.classList.contains("dark") ? "DARK" : "LIGHT";
}

/** Device type + color scheme, resolved synchronously and kept in sync after. */
export function useUiElementContext() {
  const [deviceType, setDeviceType] =
    useState<UiElementDeviceType>(readDeviceType);
  const [colorType, setColorType] = useState<UiElementColorType>(readColorType);

  const resolveDeviceType = useCallback(() => {
    setDeviceType(readDeviceType());
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      `(max-width: ${MOBILE_BREAKPOINT - 1}px)`
    );

    // eslint-disable-next-line react-hooks/set-state-in-effect -- read viewport on mount; unavailable during SSR
    resolveDeviceType();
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
  }, [resolveDeviceType]);

  // next-themes toggles the class on <html>; mirror it so a theme switch
  // refetches the matching artwork without re-reading the DOM on every render.
  useEffect(() => {
    const sync = () => setColorType(readColorType());
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  return { deviceType, colorType };
}

/**
 * The `/ui-elements` query for a component slot. Both the prefetcher and the
 * carousel call this with the same params, so they share one cache entry.
 */
export function useUiElementsQuery(
  uiComponentType: UIComponentType,
  options?: { enabled?: boolean }
) {
  const { deviceType, colorType } = useUiElementContext();

  const params = useMemo(
    () => ({
      ui_component_type: uiComponentType,
      device_type: deviceType,
      color_type: colorType,
    }),
    [uiComponentType, deviceType, colorType]
  );

  const query = useUiElementsListUiElements(params, {
    query: {
      queryKey: getUiElementsListUiElementsQueryKey(params),
      enabled: options?.enabled ?? true,
    },
  });

  return { query, deviceType, colorType };
}
