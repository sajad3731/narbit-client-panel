"use client";

import { useAuthStore } from "@/lib/auth";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import {
  getApiRouterTypeNOTIFICATIONListNotificationsQueryKey,
  type NotificationOutputDTOV1,
  useApiRouterTypeNOTIFICATIONMarkAllAsRead,
  useApiRouterTypeNOTIFICATIONMarkAsRead,
} from "@narbit/data";
import { BellCheckCustomIcon, Button, cn } from "@narbit/uikit";
import { useQueryClient } from "@tanstack/react-query";
import { useVirtualizer } from "@tanstack/react-virtual";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import ApiError from "../api-error/ApiError";
import { giftCardNotificationHref } from "./gift-card-notification";
import NotifBoxLoading from "./notif-box-loading";
import NotifItem from "./notif-item";
import NotificationDetailModal from "./notification-detail-modal";
import {
  useNotificationsInfinite,
  type NotificationListFilter,
} from "./use-notifications-infinite";

interface CategorizedNotifications {
  today: NotificationOutputDTOV1[];
  yesterday: NotificationOutputDTOV1[];
  last7Days: NotificationOutputDTOV1[];
  older: NotificationOutputDTOV1[];
}

type NotificationSectionId = keyof CategorizedNotifications;

type NotificationFeedRow =
  | { type: "section"; id: NotificationSectionId; title: string }
  | { type: "notification"; notification: NotificationOutputDTOV1 };

const SECTION_ORDER: ReadonlyArray<{
  id: NotificationSectionId;
  title: string;
}> = [
  { id: "today", title: "امروز" },
  { id: "yesterday", title: "دیروز" },
  { id: "last7Days", title: "7 روز گذشته" },
  { id: "older", title: "قدیمی‌تر" },
];

const SECTION_ROW_ESTIMATE_PX = 36;
const NOTIFICATION_ROW_ESTIMATE_PX = 120;
const OVERSCAN = 6;
const FETCH_AHEAD_ROWS = 5;

function categorizeByDate(
  items: NotificationOutputDTOV1[]
): CategorizedNotifications {
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);
  const startOfLast7Days = new Date(startOfToday);
  startOfLast7Days.setDate(startOfLast7Days.getDate() - 7);

  const result: CategorizedNotifications = {
    today: [],
    yesterday: [],
    last7Days: [],
    older: [],
  };

  for (const item of items) {
    const date = new Date(item.created_at);
    if (date >= startOfToday) {
      result.today.push(item);
    } else if (date >= startOfYesterday) {
      result.yesterday.push(item);
    } else if (date >= startOfLast7Days) {
      result.last7Days.push(item);
    } else {
      result.older.push(item);
    }
  }

  return result;
}

function toFeedRows(items: NotificationOutputDTOV1[]): NotificationFeedRow[] {
  const categorized = categorizeByDate(items);
  const rows: NotificationFeedRow[] = [];

  for (const section of SECTION_ORDER) {
    const sectionItems = categorized[section.id];
    if (sectionItems.length === 0) continue;
    rows.push({ type: "section", id: section.id, title: section.title });
    for (const notification of sectionItems) {
      rows.push({ type: "notification", notification });
    }
  }

  return rows;
}

function NotificationFeedRowView({
  row,
  isSectionEnd,
  onOpenNotification,
}: {
  row: NotificationFeedRow;
  isSectionEnd: boolean;
  onOpenNotification: (value: NotificationOutputDTOV1) => void;
}) {
  switch (row.type) {
    case "section":
      return (
        <div className="w-full pt-4 text-xs font-bold text-muted-foreground">
          {row.title}
        </div>
      );
    case "notification":
      return (
        <NotifItem
          info={row.notification}
          isSectionEnd={isSectionEnd}
          openNotifDetailHandler={onOpenNotification}
        />
      );
    default: {
      const unreachable: never = row;
      return unreachable;
    }
  }
}

function VirtualNotificationFeed({
  rows,
  className,
  hasNextPage,
  isFetchingNextPage,
  isFetchNextPageError,
  fetchNextPage,
  onOpenNotification,
}: {
  rows: NotificationFeedRow[];
  className: string;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isFetchNextPageError: boolean;
  fetchNextPage: () => Promise<unknown>;
  onOpenNotification: (value: NotificationOutputDTOV1) => void;
}) {
  const parentRef = useRef<HTMLDivElement>(null);
  const fetchingRef = useRef(false);

  // TanStack Virtual returns unstable function identities; React Compiler must skip this call.
  // eslint-disable-next-line react-hooks/incompatible-library -- useVirtualizer API is incompatible with React Compiler memoization
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: (index) =>
      rows[index]?.type === "section"
        ? SECTION_ROW_ESTIMATE_PX
        : NOTIFICATION_ROW_ESTIMATE_PX,
    overscan: OVERSCAN,
    getItemKey: (index) => {
      const row = rows[index];
      if (!row) return index;
      return row.type === "section"
        ? `section:${row.id}`
        : row.notification.notification_uuid;
    },
  });

  const virtualItems = virtualizer.getVirtualItems();
  const lastIndex = virtualItems.at(-1)?.index ?? -1;

  useEffect(() => {
    if (
      rows.length === 0 ||
      !hasNextPage ||
      isFetchingNextPage ||
      isFetchNextPageError
    ) {
      return;
    }
    if (lastIndex < rows.length - FETCH_AHEAD_ROWS || fetchingRef.current) {
      return;
    }

    fetchingRef.current = true;
    void fetchNextPage()
      .catch(() => undefined)
      .finally(() => {
        fetchingRef.current = false;
      });
  }, [
    lastIndex,
    rows.length,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  ]);

  return (
    <div ref={parentRef} className={className}>
      {rows.length > 0 && (
        <div
          className="relative w-full"
          style={{ height: virtualizer.getTotalSize() }}
        >
          {virtualItems.map((virtualRow) => {
            const row = rows[virtualRow.index];
            if (!row) return null;
            const nextRow = rows[virtualRow.index + 1];
            return (
              <div
                key={virtualRow.key}
                data-index={virtualRow.index}
                ref={virtualizer.measureElement}
                className="absolute top-0 left-0 w-full"
                style={{ transform: `translateY(${virtualRow.start}px)` }}
              >
                <NotificationFeedRowView
                  row={row}
                  isSectionEnd={
                    nextRow === undefined || nextRow.type === "section"
                  }
                  onOpenNotification={onOpenNotification}
                />
              </div>
            );
          })}
        </div>
      )}

      {isFetchingNextPage || isFetchNextPageError ? (
        <div className="flex min-h-14 items-center justify-center py-4">
          {isFetchingNextPage ? (
            <Loader2
              className="size-5 animate-spin text-muted-foreground"
              aria-label="در حال بارگذاری"
            />
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void fetchNextPage()}
              data-attr="notif-box-retry-btn-load-more-notifications"
              id="notif-box-retry-btn-load-more-notifications"
            >
              تلاش مجدد
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}

const NotifBox = () => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [activeFilter, setActiveFilter] =
    useState<NotificationListFilter>("ALL");
  const [activeNotif, setActiveNotif] =
    useState<NotificationOutputDTOV1 | null>(null);

  const userUuid = useAuthStore((s) => s.user?.id) ?? getStoredUserUuid() ?? "";
  const {
    items,
    notReadTotalCount,
    isLoading,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useNotificationsInfinite(userUuid, activeFilter);

  const { mutate, isPending } = useApiRouterTypeNOTIFICATIONMarkAllAsRead({
    mutation: {
      onSuccess: () => {
        void queryClient.invalidateQueries({
          queryKey:
            getApiRouterTypeNOTIFICATIONListNotificationsQueryKey(userUuid),
        });
      },
    },
  });

  const { mutate: markAsRead } = useApiRouterTypeNOTIFICATIONMarkAsRead({
    mutation: {
      onSuccess: () => {
        void queryClient.invalidateQueries({
          queryKey:
            getApiRouterTypeNOTIFICATIONListNotificationsQueryKey(userUuid),
        });
      },
    },
  });

  const noData = items.length === 0 && activeFilter === "ALL";
  const isAllRead = notReadTotalCount === 0;
  const rows = useMemo(() => toFeedRows(items), [items]);

  const openNotifDetailHandler = (value: NotificationOutputDTOV1) => {
    // Gift card updates go straight to the order; there is nothing more to read.
    const orderHref = giftCardNotificationHref(value);
    if (!orderHref) {
      setActiveNotif(value);
      return;
    }
    if (!value.is_read) {
      markAsRead({ userUuid, notificationUuid: value.notification_uuid });
    }
    router.push(orderHref);
  };

  const closeNotifDetail = () => {
    setActiveNotif(null);
  };

  const readAllHandler = () => {
    mutate({ userUuid: userUuid, data: [] });
  };

  if (isError && items.length === 0) {
    return (
      <div
        className="w-full overflow-y-auto bg-background p-0 md:max-h-[60vh] md:min-h-[300px] md:p-4"
        style={{ direction: "rtl" }}
      >
        <div className="text-xl font-bold text-foreground">اعلان‌ها</div>
        <div className="w-full py-10">
          <ApiError
            retryFunction={() => {
              void refetch();
            }}
          />
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <NotifBoxLoading />;
  }

  if (noData) {
    return (
      <div
        className="w-full overflow-y-auto bg-background p-0 md:max-h-[60vh] md:min-h-[300px] md:p-4"
        style={{ direction: "rtl" }}
      >
        <div className="text-xl font-bold text-foreground">اعلان‌ها</div>
        <div className="flex w-full flex-col items-center justify-center gap-y-4 py-[100px] md:pt-14 md:pb-10">
          <Bell className="h-10 w-10 text-muted-foreground" />
          <div className="text-xs font-medium text-muted-foreground">
            هنوز اعلانی ندارید.
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div
        className="w-full bg-background p-0 md:h-[60vh] md:p-4"
        style={{ direction: "rtl" }}
      >
        <div className="flex w-full items-center justify-between">
          <div className="text-xl font-bold text-foreground">اعلان‌ها</div>
          {!isAllRead && (
            <Button
              variant="ghost"
              className="px-0 hover:bg-transparent!"
              onClick={readAllHandler}
              disabled={isPending}
              data-attr="notif-box-read-all-btn-mark-all-read"
              id="notif-box-read-all-btn-mark-all-read"
            >
              <CheckCheck className="h-4 w-4" />
              خواندن همه
            </Button>
          )}
        </div>
        {!isAllRead && (
          <div className="mt-4 flex items-center gap-x-2">
            <Button
              variant="outline"
              size="sm"
              className={cn(
                "shrink-0 text-xs",
                activeFilter === "ALL"
                  ? "border-orange-600 text-orange-600"
                  : "text-muted-foreground"
              )}
              onClick={() => setActiveFilter("ALL")}
              data-attr="notif-box-filter-btn-show-all-notifications"
              id="notif-box-filter-btn-show-all-notifications"
            >
              همه
            </Button>
            <Button
              variant="outline"
              size="sm"
              className={cn(
                "shrink-0 text-xs",
                activeFilter === "UNREAD"
                  ? "border-orange-600 text-orange-600"
                  : "text-muted-foreground"
              )}
              onClick={() => setActiveFilter("UNREAD")}
              data-attr="notif-box-filter-btn-show-unread-notifications"
              id="notif-box-filter-btn-show-unread-notifications"
            >
              خوانده نشده
            </Button>
          </div>
        )}
        {isAllRead && (
          <div className="flex w-full flex-col items-center justify-center gap-y-4 pt-14 pb-10">
            <div className="relative flex h-10 w-10 items-center justify-center">
              <BellCheckCustomIcon className="absolute h-10 w-10 stroke-1 text-muted-foreground" />
            </div>
            <div className="text-xs font-medium text-muted-foreground">
              همه اعلان‌ها خوانده شدند.
            </div>
          </div>
        )}
        <VirtualNotificationFeed
          key={activeFilter}
          rows={rows}
          className={cn(
            "custom-scroll w-full overflow-y-auto",
            isAllRead
              ? "h-[calc(100dvh-290px)] md:h-[calc(100%-200px)]"
              : "h-[calc(100dvh-168px)] md:h-[calc(100%-92px)]"
          )}
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          isFetchNextPageError={isFetchNextPageError}
          fetchNextPage={fetchNextPage}
          onOpenNotification={openNotifDetailHandler}
        />
      </div>

      <NotificationDetailModal
        activeNotif={activeNotif}
        closeNotifDetail={closeNotifDetail}
      />
    </>
  );
};

export default NotifBox;
