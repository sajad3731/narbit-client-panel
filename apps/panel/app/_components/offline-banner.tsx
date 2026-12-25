"use client";

/**
 * Thin persistent bar shown when connectivity drops mid-session.
 *
 * Deliberately not the full-page `OfflineView`: once the app is loaded and the
 * user is looking at their portfolio, replacing the screen wholesale would
 * destroy context they may still want to read. The full page is for a failed
 * navigation; this is for a live session that lost its connection.
 */

import React, { useLayoutEffect, useRef } from "react";
import { WifiOff } from "lucide-react";
import faOffline from "@narbit/i18n/locales/fa/panel/offline.json";
import { useOnlineStatus } from "@/lib/pwa/use-online-status";

/** Read by `.app-chrome` and `body` padding so the navbar sits under this bar. */
const OFFLINE_BANNER_HEIGHT_VAR = "--offline-banner-height";

export function OfflineBanner() {
  const { status } = useOnlineStatus();
  const bannerRef = useRef<HTMLDivElement>(null);
  const visible = status !== "online";

  useLayoutEffect(() => {
    const root = document.documentElement;
    if (!visible) {
      root.style.removeProperty(OFFLINE_BANNER_HEIGHT_VAR);
      return;
    }

    const node = bannerRef.current;
    if (!node) return;

    const publish = () => {
      root.style.setProperty(
        OFFLINE_BANNER_HEIGHT_VAR,
        `${node.getBoundingClientRect().height}px`
      );
    };

    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(node);
    return () => {
      observer.disconnect();
      root.style.removeProperty(OFFLINE_BANNER_HEIGHT_VAR);
    };
  }, [visible, status]);

  if (!visible) return null;

  const message =
    status === "origin-only"
      ? faOffline.bannerApiUnreachable
      : faOffline.bannerOffline;

  return (
    <div
      role="status"
      aria-live="polite"
      ref={bannerRef}
      className="fixed inset-x-0 top-0 z-[60] flex items-center justify-center gap-2 bg-destructive px-4 py-2 text-center text-xs font-medium text-destructive-foreground"
    >
      <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
