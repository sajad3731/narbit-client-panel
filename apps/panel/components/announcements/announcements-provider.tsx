"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/lib/auth";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import { isAuthRoute } from "@/lib/api/routes";
import { readAdminPanelOrigin } from "@/lib/announcements/admin-origin";
import {
  ANNOUNCEMENTS_REFETCH_MS,
  announcementsQueryKey,
  fetchAnnouncements,
} from "@/lib/announcements/fetch";
import { createSeenStore } from "@/lib/announcements/frequency";
import {
  isFramedByAdmin,
  isPreviewRequested,
} from "@/lib/announcements/preview-protocol";
import { normalizePath } from "@/lib/announcements/route-match";
import { hasTimeBounds } from "@/lib/announcements/schedule";
import type {
  Announcement,
  AnnouncementPlatform,
} from "@/lib/announcements/types";
import { getNativeAppInfo } from "@/lib/native/native-app";
import { useIsClient } from "@/lib/pwa/use-is-client";
import { AnnouncementPreview } from "./announcement-preview";
import { AnnouncementsView } from "./announcements-view";

const NO_ITEMS: Announcement[] = [];

/** How often time windows / expiry are re-checked while items are loaded. */
const CLOCK_TICK_MS = 30_000;

/** Admin origin when this load is a framed admin preview, else null. */
function detectPreviewOrigin(): string | null {
  if (typeof window === "undefined") return null;
  if (!isPreviewRequested(window.location.search)) return null;
  const adminOrigin = readAdminPanelOrigin();
  if (!adminOrigin || !isFramedByAdmin(window, adminOrigin)) return null;
  return adminOrigin;
}

/**
 * Targeted alerts and modals ("Announcements", spec §6–9). Mounted once in
 * the root `Providers`, beside `SupportModal`, so it covers every signed-in
 * layout (dashboard, profile, verification) with one fetch.
 *
 * - Signed out, auth still initialising, or on an auth route: no request,
 *   nothing rendered.
 * - Admin preview (`?announcement_preview=1` inside the admin panel frame):
 *   no live fetch; renders the draft the admin posts (see
 *   `AnnouncementPreview`).
 *
 * Must sit under a Suspense boundary: it reads the pathname.
 */
export function AnnouncementsProvider() {
  const isClient = useIsClient();
  const pathname = normalizePath(usePathname() ?? "/");
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const storeUserUuid = useAuthStore((s) => s.user?.id);
  // Decided once per page load; the query string can change afterwards.
  const [previewOrigin] = useState(detectPreviewOrigin);

  if (!isClient) return null;
  if (previewOrigin) {
    return (
      <AnnouncementPreview adminOrigin={previewOrigin} pathname={pathname} />
    );
  }

  const userUuid = storeUserUuid ?? getStoredUserUuid();
  if (
    !isInitialized ||
    !isAuthenticated ||
    !userUuid ||
    isAuthRoute(pathname)
  ) {
    return null;
  }
  return <LiveAnnouncements userUuid={userUuid} pathname={pathname} />;
}

interface LiveAnnouncementsProps {
  userUuid: string;
  pathname: string;
}

function LiveAnnouncements({ userUuid, pathname }: LiveAnnouncementsProps) {
  // Client-only (gated on useIsClient above), so the bridge globals are
  // readable during render.
  const { isApp, appVersion } = getNativeAppInfo();
  const platform: AnnouncementPlatform = isApp ? "MOBILE_APP" : "WEB";
  // MOBILE_APP without a version is a 422; a shell too old to report its
  // version gets no announcements rather than web-only ones.
  const canFetch = platform === "WEB" || appVersion !== "";

  const [seenStore] = useState(() => createSeenStore());

  // Mount (app start) and a new user (login) fetch through the key; then
  // every 5 minutes, paused while the tab is hidden.
  const { data: items = NO_ITEMS, dataUpdatedAt } = useQuery({
    queryKey: announcementsQueryKey(userUuid, platform, appVersion),
    queryFn: ({ signal }) =>
      fetchAnnouncements(userUuid, platform, appVersion, signal),
    enabled: canFetch,
    staleTime: ANNOUNCEMENTS_REFETCH_MS,
    refetchInterval: ANNOUNCEMENTS_REFETCH_MS,
    refetchIntervalInBackground: false,
    // A failed poll keeps the last list; never toast the user about it.
    meta: { suppressErrorToast: true },
  });

  const [clock, setClock] = useState(0);
  const timed = hasTimeBounds(items);
  useEffect(() => {
    if (!timed) return;
    const tick = () => setClock(Date.now());
    const id = window.setInterval(tick, CLOCK_TICK_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [timed]);

  // The last fetch is a lower bound for "now" between clock ticks.
  const nowMs = Math.max(clock, dataUpdatedAt);

  return (
    <AnnouncementsView
      items={items}
      pathname={pathname}
      nowMs={nowMs}
      seenStore={seenStore}
    />
  );
}
