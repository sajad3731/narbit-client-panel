import { customFetch } from "@narbit/data";
import type {
  Announcement,
  AnnouncementPlatform,
  AnnouncementsResponse,
} from "./types";

export const ANNOUNCEMENTS_REFETCH_MS = 5 * 60 * 1000;

export function announcementsQueryKey(
  userUuid: string,
  platform: AnnouncementPlatform,
  appVersion: string
) {
  return ["announcements", userUuid, platform, appVersion] as const;
}

/**
 * `GET /api/v1/users/{user_uuid}/announcements`. Goes through `customFetch`
 * like the generated clients, so it gets the bearer (or the cookie-mode BFF
 * base URL) and the shared 401 → refresh → logout handling.
 */
export async function fetchAnnouncements(
  userUuid: string,
  platform: AnnouncementPlatform,
  appVersion: string,
  signal?: AbortSignal
): Promise<Announcement[]> {
  const params = new URLSearchParams({ platform });
  if (platform === "MOBILE_APP") params.set("app_version", appVersion);
  const response = await customFetch<{ data: AnnouncementsResponse | null }>(
    `/api/v1/users/${encodeURIComponent(userUuid)}/announcements?${params}`,
    { method: "GET", signal }
  );
  const items = response.data?.items;
  return Array.isArray(items) ? items : [];
}
