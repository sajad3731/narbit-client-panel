"use client";

import React, { useState } from "react";
import {
  Button,
  Skeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@narbit/uikit";
import { Activity, History } from "lucide-react";
import {
  getApiRouterTypeAUTHENTICATIONSearchUserSessionsQueryKey,
  getApiRouterTypePROFILESearchUserEventsQueryKey,
  useApiRouterTypePROFILESearchUserEvents,
  useApiRouterTypeAUTHENTICATIONSearchUserSessions,
} from "@narbit/data";
import {
  ActivityCard,
  EmptyState,
  SectionCard,
  SessionCard,
  useProfileUser,
} from "@/components/profile";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { formatDate } from "@narbit/utils";

const PAGE_PARAMS = { page: 1, page_size: 50 } as const;
type ActivityTab = "events" | "logins";
type SelectedRow =
  | { type: "event"; uuid: string }
  | { type: "login"; uuid: string }
  | null;

export default function ActivityPage() {
  const [tab, setTab] = useState<ActivityTab>("logins");
  const [selectedRow, setSelectedRow] = useState<SelectedRow>(null);
  const { userUuid } = useProfileUser();

  const { data: eventsResponse, isLoading } =
    useApiRouterTypePROFILESearchUserEvents(userUuid, PAGE_PARAMS, {
      query: {
        enabled: Boolean(userUuid) && tab === "events",
        queryKey: getApiRouterTypePROFILESearchUserEventsQueryKey(
          userUuid,
          PAGE_PARAMS
        ),
      },
    });
  const { data: sessionsResponse, isLoading: isSessionsLoading } =
    useApiRouterTypeAUTHENTICATIONSearchUserSessions(userUuid, PAGE_PARAMS, {
      query: {
        enabled: Boolean(userUuid) && tab === "logins",
        queryKey: getApiRouterTypeAUTHENTICATIONSearchUserSessionsQueryKey(
          userUuid,
          PAGE_PARAMS
        ),
      },
    });

  const events = eventsResponse?.data?.items ?? [];
  const sessions = sessionsResponse?.data?.items ?? [];
  const selectedSession =
    selectedRow?.type === "login"
      ? (sessions.find(
          (session) => session.session_uuid === selectedRow.uuid
        ) ?? null)
      : null;
  const selectedEvent =
    selectedRow?.type === "event"
      ? (events.find((event) => event.event_uuid === selectedRow.uuid) ?? null)
      : null;
  const selectedDetails = selectedSession ?? selectedEvent;
  const drawerTitle = selectedSession
    ? selectedSession.is_success
      ? "ورود موفق"
      : "ورود ناموفق"
    : selectedEvent
      ? selectedEvent.event_meta.title
      : "جزئیات فعالیت";

  return (
    <div
      className="mx-auto flex w-[calc(100vw-32px)] max-w-[508px] flex-col gap-4"
      dir="rtl"
    >
      <p className="text-xl font-bold text-foreground">تاریخچه فعالیت‌ها</p>

      <Tabs value={tab} onValueChange={(value) => setTab(value as ActivityTab)}>
        <TabsList className="grid h-10 w-full grid-cols-2" dir="rtl">
          <TabsTrigger
            value="logins"
            className="gap-1.5"
            data-attr="profile-security-activity-tab-show-logins"
            id="profile-security-activity-tab-show-logins"
          >
            ورودها
          </TabsTrigger>
          <TabsTrigger
            value="events"
            className="gap-1.5"
            data-attr="profile-security-activity-tab-show-events"
            id="profile-security-activity-tab-show-events"
          >
            عملیات
          </TabsTrigger>
        </TabsList>

        <TabsContent value="events" className="mt-4">
          {isLoading ? (
            <SectionCard className="flex flex-col gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full rounded-lg" />
              ))}
            </SectionCard>
          ) : events.length === 0 ? (
            <EmptyState
              icon={Activity}
              title="فعالیتی ثبت نشده"
              description="تاریخچه فعالیت‌های امنیتی شما اینجا نمایش داده خواهد شد."
            />
          ) : (
            <SectionCard>
              {events.map((event) => (
                <ActivityCard
                  key={event.event_uuid}
                  event={event}
                  onClick={() =>
                    setSelectedRow({ type: "event", uuid: event.event_uuid })
                  }
                  analyticsId="profile-security-activity-event-card-open-event-detail"
                />
              ))}
            </SectionCard>
          )}
        </TabsContent>

        <TabsContent value="logins" className="mt-4">
          {isSessionsLoading ? (
            <SectionCard className="flex flex-col gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full rounded-lg" />
              ))}
            </SectionCard>
          ) : sessions.length === 0 ? (
            <EmptyState
              icon={History}
              title="گزارش ورودی ثبت نشده"
              description="ورودهای اخیر حساب و نشست‌های گذشته اینجا نمایش داده می‌شود."
            />
          ) : (
            <SectionCard>
              {sessions.map((session) => (
                <SessionCard
                  key={session.session_uuid}
                  session={session}
                  onClick={() =>
                    setSelectedRow({
                      type: "login",
                      uuid: session.session_uuid,
                    })
                  }
                  analyticsId="profile-security-activity-login-card-open-login-detail"
                />
              ))}
            </SectionCard>
          )}
        </TabsContent>
      </Tabs>

      <DrawerOrModal
        open={Boolean(selectedDetails)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedRow(null);
          }
        }}
        title={drawerTitle}
        dialogContentClassName="max-w-[372px]"
      >
        <div className="flex flex-col gap-4" dir="rtl">
          {selectedDetails ? (
            <>
              <div className="flex">
                <div className="flex flex-1 flex-col gap-1">
                  <p className="text-xs font-semibold text-foreground">تاریخ</p>
                  <p className="text-xs font-medium text-muted-foreground">
                    {formatDate(selectedDetails.created_at)}
                  </p>
                </div>
                <div className="flex flex-1 flex-col gap-1">
                  <p className="text-xs font-semibold text-foreground">IP</p>
                  <p className="text-xs font-medium text-muted-foreground">
                    {selectedDetails.ip_address}
                  </p>
                </div>
              </div>

              <div className="flex">
                <div className="flex flex-1 flex-col gap-1">
                  <p className="text-xs font-semibold text-foreground">
                    مرورگر
                  </p>
                  <p className="text-xs font-medium text-muted-foreground">
                    {selectedDetails.browser}
                  </p>
                </div>
                <div className="flex flex-1 flex-col gap-1">
                  <p className="text-xs font-semibold text-foreground">
                    دستگاه
                  </p>
                  <p className="text-xs font-medium text-muted-foreground">
                    {selectedDetails.device_type === "desktop"
                      ? "دسکتاپ"
                      : "موبایل"}
                  </p>
                </div>
              </div>

              <div className="flex">
                <div className="flex flex-1 flex-col gap-1">
                  <p className="text-xs font-semibold text-foreground">
                    سیستم عامل
                  </p>
                  <p className="text-xs font-medium text-muted-foreground">
                    {selectedDetails.os_type}
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                className="mt-2 h-10"
                onClick={() => setSelectedRow(null)}
                data-attr="profile-security-activity-detail-back-btn-close-detail"
                id="profile-security-activity-detail-back-btn-close-detail"
              >
                بازگشت
              </Button>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              موردی برای نمایش انتخاب نشده است.
            </p>
          )}
        </div>
      </DrawerOrModal>
    </div>
  );
}
