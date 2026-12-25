"use client";

import React, { useCallback, useMemo, useState } from "react";
import { Button, Skeleton, Spinner, cn } from "@narbit/uikit";
import { Monitor, Smartphone, ChevronLeft, CheckCircle } from "lucide-react";
import {
  useApiRouterTypeAUTHENTICATIONSearchUserDevices,
  useApiRouterTypeAUTHENTICATIONExpireSession,
  useApiRouterTypeAUTHENTICATIONExpireAllOtherSessions,
  getApiRouterTypeAUTHENTICATIONSearchUserDevicesQueryKey,
} from "@narbit/data";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { formatDate } from "@narbit/utils";
import { EmptyState, useProfileUser } from "@/components/profile";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { SUPPRESS_ERROR_TOAST } from "@/lib/api/query-client";

const PAGE_PARAMS = { page: 1, page_size: 50 } as const;

export default function SessionsPage() {
  const queryClient = useQueryClient();
  const { userUuid } = useProfileUser();
  const [selectedSessionUuid, setSelectedSessionUuid] = useState<string | null>(
    null
  );
  const [isExpireAllModalOpen, setIsExpireAllModalOpen] = useState(false);

  const { data: sessionsResponse, isLoading } =
    useApiRouterTypeAUTHENTICATIONSearchUserDevices(userUuid, PAGE_PARAMS);
  const expireSession =
    useApiRouterTypeAUTHENTICATIONExpireSession(SUPPRESS_ERROR_TOAST);
  const expireAll =
    useApiRouterTypeAUTHENTICATIONExpireAllOtherSessions(SUPPRESS_ERROR_TOAST);

  const sessions = useMemo(
    () => sessionsResponse?.data?.items ?? [],
    [sessionsResponse?.data?.items]
  );
  const orderedSessions = useMemo(
    () =>
      [...sessions].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      ),
    [sessions]
  );
  const currentSession = useMemo(
    () => orderedSessions.find((session) => session.current_device),
    [orderedSessions]
  );
  const orderedOtherSessions = useMemo(
    () => orderedSessions.filter((session) => !session.current_device),
    [orderedSessions]
  );
  const canExpireAll = orderedOtherSessions.length > 0;
  const selectedSession = useMemo(
    () =>
      orderedOtherSessions.find(
        (session) => session.session_uuid === selectedSessionUuid
      ) ?? null,
    [orderedOtherSessions, selectedSessionUuid]
  );

  const invalidateSessions = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: getApiRouterTypeAUTHENTICATIONSearchUserDevicesQueryKey(
        userUuid,
        PAGE_PARAMS
      ),
    });
  }, [queryClient, userUuid]);

  const handleExpireSession = useCallback(
    (sessionUuid: string) => {
      if (!userUuid) return;
      expireSession.mutate(
        { userUuid, sessionUuid },
        {
          onSuccess: () => {
            toast.success("دستگاه مورد نظر حذف شد.", {
              icon: <CheckCircle className="size-4 text-green-600" />,
            });
            setSelectedSessionUuid(null);
            invalidateSessions();
          },
          onError: (err: unknown) => {
            const message = (
              err as { data?: { detail?: { message_fa?: string } } }
            )?.data?.detail?.message_fa;
            toast.error(message ?? "خطا در خاتمه نشست.");
          },
        }
      );
    },
    [userUuid, expireSession, invalidateSessions]
  );

  const handleExpireAll = useCallback(() => {
    if (!userUuid) return;
    expireAll.mutate(
      { userUuid },
      {
        onSuccess: () => {
          toast.success("دستگاه‌های متصل حذف شدند.", {
            icon: <CheckCircle className="size-4 text-green-600" />,
          });
          invalidateSessions();
        },
        onError: (err: unknown) => {
          const message = (
            err as { data?: { detail?: { message_fa?: string } } }
          )?.data?.detail?.message_fa;
          toast.error(message ?? "خطا در خاتمه نشست‌ها.");
        },
      }
    );
  }, [userUuid, expireAll, invalidateSessions]);

  const handleOpenSessionDetails = useCallback((sessionUuid: string) => {
    setSelectedSessionUuid(sessionUuid);
  }, []);

  const isPending = expireSession.isPending || expireAll.isPending;

  const getDeviceIcon = (deviceType: string) => {
    if (deviceType === "desktop") {
      return <Monitor className="size-4 text-muted-foreground" />;
    }
    return <Smartphone className="size-4 text-muted-foreground" />;
  };

  return (
    <div
      className="mx-auto flex w-[calc(100vw-32px)] max-w-[508px] flex-col gap-4 lg:px-2"
      dir="rtl"
    >
      <p className="mb-4 text-xl font-bold text-foreground">دستگاه‌های متصل</p>

      {isLoading ? (
        <div className="space-y-2 rounded-2xl border border-border/60 bg-card p-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      ) : orderedSessions.length === 0 ? (
        <EmptyState icon={Monitor} title="نشست فعالی یافت نشد" />
      ) : (
        <>
          {currentSession ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 rounded-full bg-muted p-2">
                {getDeviceIcon(currentSession.device_type)}
              </div>
              <div className="flex flex-col gap-1">
                <p className={cn("text-sm font-bold")}>
                  {currentSession.os_type}
                </p>
                <p className="rounded-full bg-green-600 px-2 py-1 text-xs font-medium text-white">
                  دستگاه فعلی
                </p>
                <p className="text-xs text-muted-foreground">
                  {currentSession.ip_address}
                </p>
              </div>

              <ChevronLeft className="mr-auto size-4 stroke-1 text-muted-foreground" />
            </div>
          ) : null}

          {canExpireAll && (
            <Button
              variant="ghost"
              className="mx-auto w-fit text-destructive"
              disabled={!canExpireAll || isPending}
              onClick={() => setIsExpireAllModalOpen(true)}
              data-attr="profile-security-sessions-expire-all-btn-open-expire-all-confirm"
              id="profile-security-sessions-expire-all-btn-open-expire-all-confirm"
            >
              خروج از همه دستگاه‌های دیگر
            </Button>
          )}

          <div className="space-y-2">
            {orderedOtherSessions.map((session) => (
              <button
                key={session.session_uuid}
                type="button"
                onClick={() => handleOpenSessionDetails(session.session_uuid)}
                data-attr="profile-security-sessions-row-open-session-detail"
                id={`profile-security-sessions-row-open-session-detail-${session.session_uuid}`}
                className={cn(
                  "w-full border-b p-3 text-right",
                  "border-border",
                  "last:border-b-0"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 rounded-full bg-muted p-2">
                    {getDeviceIcon(session.device_type)}
                  </div>
                  <div className="flex flex-col gap-1">
                    <p className="text-sm font-bold">{session.os_type}</p>
                    <p className="text-xs font-medium text-muted-foreground">
                      آخرین ورود {formatDate(session.created_at)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {session.ip_address}
                    </p>
                  </div>

                  <ChevronLeft className="mr-auto size-4 stroke-1 text-muted-foreground" />
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      <DrawerOrModal
        open={Boolean(selectedSession)}
        onOpenChange={(open) => {
          if (isPending) return;
          if (!open) {
            setSelectedSessionUuid(null);
          }
        }}
        title="دستگاه متصل"
        dialogContentClassName="max-w-[372px]"
      >
        <div className="flex flex-col gap-4" dir="rtl">
          {selectedSession ? (
            <>
              <div className="flex">
                <div className="flex flex-1 flex-col gap-1">
                  <p className="text-xs font-semibold text-foreground">تاریخ</p>
                  <p className="text-xs font-medium text-muted-foreground">
                    {formatDate(selectedSession.created_at)}
                  </p>
                </div>
                <div className="flex flex-1 flex-col gap-1">
                  <p className="text-xs font-semibold text-foreground">IP</p>
                  <p className="text-xs font-medium text-muted-foreground">
                    {selectedSession.ip_address}
                  </p>
                </div>
              </div>

              <div className="flex">
                <div className="flex flex-1 flex-col gap-1">
                  <p className="text-xs font-semibold text-foreground">
                    مرورگر
                  </p>
                  <p className="text-xs font-medium text-muted-foreground">
                    {selectedSession.browser}
                  </p>
                </div>
                <div className="flex flex-1 flex-col gap-1">
                  <p className="text-xs font-semibold text-foreground">
                    دستگاه
                  </p>
                  <p className="text-xs font-medium text-muted-foreground">
                    {selectedSession.device_type}
                  </p>
                </div>
              </div>

              <div className="flex">
                <div className="flex flex-1 flex-col gap-1">
                  <p className="text-xs font-semibold text-foreground">
                    سیستم عامل
                  </p>
                  <p className="text-xs font-medium text-muted-foreground">
                    {selectedSession.os_type}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Button
                  type="button"
                  className="mt-4 w-full"
                  variant="destructive"
                  disabled={isPending}
                  onClick={() =>
                    handleExpireSession(selectedSession.session_uuid)
                  }
                  data-attr="profile-security-sessions-detail-expire-btn-expire-session"
                  id="profile-security-sessions-detail-expire-btn-expire-session"
                >
                  {expireSession.isPending ? (
                    <Spinner className="h-4 w-4" />
                  ) : (
                    "خروج از این دستگاه"
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-10"
                  disabled={isPending}
                  onClick={() => setSelectedSessionUuid(null)}
                  data-attr="profile-security-sessions-detail-back-btn-close-detail"
                  id="profile-security-sessions-detail-back-btn-close-detail"
                >
                  بازگشت
                </Button>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              نشستی برای نمایش انتخاب نشده است.
            </p>
          )}
        </div>
      </DrawerOrModal>

      <DrawerOrModal
        open={isExpireAllModalOpen}
        onOpenChange={(open) => {
          if (isPending) return;
          setIsExpireAllModalOpen(open);
        }}
        title="خروج از همه دستگاه‌ها"
        dialogContentClassName="max-w-[360px]"
      >
        <div className="mt-6 space-y-6" dir="rtl">
          <p className="text-xs text-foreground">
            شما از همه دستگاه های متصل خارج می‌شوید. آیا از انجام این کار
            اطمینان دارید؟
          </p>
          <div className="flex flex-col gap-2">
            <Button
              type="button"
              className="w-full"
              variant="destructive"
              disabled={!canExpireAll || isPending}
              onClick={() => {
                handleExpireAll();
                setIsExpireAllModalOpen(false);
              }}
              data-attr="profile-security-sessions-expire-all-btn-confirm-expire-all"
              id="profile-security-sessions-expire-all-btn-confirm-expire-all"
            >
              {expireAll.isPending ? (
                <Spinner className="h-4 w-4" />
              ) : (
                "خروج از همه دستگاه‌های دیگر"
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              disabled={isPending}
              onClick={() => setIsExpireAllModalOpen(false)}
              data-attr="profile-security-sessions-expire-all-btn-cancel-expire-all"
              id="profile-security-sessions-expire-all-btn-cancel-expire-all"
            >
              بازگشت
            </Button>
          </div>
        </div>
      </DrawerOrModal>
    </div>
  );
}
