"use client";

import { useInfiniteQuery, type InfiniteData } from "@tanstack/react-query";
import { apiRouterTypeNOTIFICATIONListNotifications } from "@narbit/data/fetchers/notification";
import { getApiRouterTypeNOTIFICATIONListNotificationsQueryKey } from "@narbit/data/hooks/notification";
import type {
  ApiRouterTypeNOTIFICATIONListNotificationsParams,
  NotificationOutputDTOV1,
  SearchNotificationsOutputDTOV1,
} from "@narbit/data/model";

const NOTIFICATION_PAGE_SIZE = 20;

const EMPTY_NOTIFICATIONS: NotificationOutputDTOV1[] = [];

export type NotificationListFilter = "ALL" | "UNREAD";

type NotificationsPage = {
  data: SearchNotificationsOutputDTOV1;
  status: number;
};

type NotificationsInfiniteData = {
  items: NotificationOutputDTOV1[];
  totalCount: number;
  notReadTotalCount: number;
};

function getFilterKey(filter: NotificationListFilter) {
  return filter === "UNREAD"
    ? { is_read: false as const, page_size: NOTIFICATION_PAGE_SIZE }
    : { page_size: NOTIFICATION_PAGE_SIZE };
}

/**
 * Shares the Orval list prefix so mark-as-read and mark-all invalidation
 * refresh every loaded page and the header badge together.
 */
function getNotificationsInfiniteQueryKey(
  userUuid: string,
  filter: NotificationListFilter
) {
  return [
    ...getApiRouterTypeNOTIFICATIONListNotificationsQueryKey(userUuid),
    "infinite",
    getFilterKey(filter),
  ] as const;
}

function unwrapPage(page: NotificationsPage) {
  if (page.status !== 200) {
    return {
      notifications: EMPTY_NOTIFICATIONS,
      totalCount: 0,
      notReadTotalCount: 0,
    };
  }

  return {
    notifications: page.data.notifications,
    totalCount: page.data.total_count,
    notReadTotalCount: page.data.not_read_total_count,
  };
}

function countUniqueNotifications(pages: NotificationsPage[]) {
  const seen = new Set<string>();
  for (const page of pages) {
    for (const notification of unwrapPage(page).notifications) {
      seen.add(notification.notification_uuid);
    }
  }
  return seen.size;
}

function selectNotifications(
  data: InfiniteData<NotificationsPage, number>
): NotificationsInfiniteData {
  const seen = new Set<string>();
  const items: NotificationOutputDTOV1[] = [];
  let totalCount = 0;
  let notReadTotalCount = 0;

  for (const page of data.pages) {
    const unwrapped = unwrapPage(page);
    totalCount = unwrapped.totalCount;
    notReadTotalCount = unwrapped.notReadTotalCount;
    for (const notification of unwrapped.notifications) {
      if (seen.has(notification.notification_uuid)) continue;
      seen.add(notification.notification_uuid);
      items.push(notification);
    }
  }

  return { items, totalCount, notReadTotalCount };
}

function getNextNotificationPage(
  lastPage: NotificationsPage,
  allPages: NotificationsPage[],
  lastPageParam: number
) {
  const { notifications, totalCount } = unwrapPage(lastPage);
  if (notifications.length < NOTIFICATION_PAGE_SIZE) return undefined;
  if (countUniqueNotifications(allPages) >= totalCount) return undefined;
  return lastPageParam + 1;
}

export function useNotificationsInfinite(
  userUuid: string,
  filter: NotificationListFilter
) {
  const query = useInfiniteQuery({
    queryKey: getNotificationsInfiniteQueryKey(userUuid, filter),
    initialPageParam: 1,
    enabled: Boolean(userUuid),
    queryFn: async ({ pageParam, signal }) => {
      const params: ApiRouterTypeNOTIFICATIONListNotificationsParams = {
        page: pageParam,
        page_size: NOTIFICATION_PAGE_SIZE,
        ...(filter === "UNREAD" ? { is_read: false } : {}),
      };
      const response = await apiRouterTypeNOTIFICATIONListNotifications(
        userUuid,
        params,
        { signal }
      );
      return {
        data: response.data,
        status: response.status,
      } satisfies NotificationsPage;
    },
    getNextPageParam: getNextNotificationPage,
    select: selectNotifications,
  });

  return {
    ...query,
    items: query.data?.items ?? EMPTY_NOTIFICATIONS,
    totalCount: query.data?.totalCount,
    notReadTotalCount: query.data?.notReadTotalCount,
  };
}
