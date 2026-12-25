import {
  getApiRouterTypeNOTIFICATIONListNotificationsQueryKey,
  type NotificationOutputDTOV1,
  useApiRouterTypeNOTIFICATIONMarkAsRead,
} from "@narbit/data";
import { DrawerOrModal } from "../drawer-or-modal";
import { formatDate } from "@narbit/utils";
import { X } from "lucide-react";
import { Button } from "@narbit/uikit";
import { useEffect } from "react";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import { useAuthStore } from "@/lib/auth";
import { useQueryClient } from "@tanstack/react-query";
import NotificationContent from "./NotificationContent";
import { isKycDocumentRejectionNotification } from "@/components/profile";
import { KycRejectionDetails } from "./kyc-rejection-details";

interface Props {
  activeNotif: NotificationOutputDTOV1 | null;
  closeNotifDetail: () => void;
}

const NotificationDetailModal = ({ activeNotif, closeNotifDetail }: Props) => {
  const queryClient = useQueryClient();
  const userUuid = useAuthStore((s) => s.user?.id) ?? getStoredUserUuid() ?? "";
  const { mutate } = useApiRouterTypeNOTIFICATIONMarkAsRead({
    mutation: {
      onSuccess: () => {
        void queryClient.invalidateQueries({
          // Paramless on purpose: the list and the unread badge in notif-box
          // mount this endpoint with different params, and React Query
          // prefix-matches array keys, so the paramless key refreshes both the
          // row that was just read and the badge count above it.
          queryKey:
            getApiRouterTypeNOTIFICATIONListNotificationsQueryKey(userUuid),
        });
      },
    },
  });

  useEffect(() => {
    if (activeNotif && !activeNotif.is_read) {
      mutate({
        userUuid: userUuid,
        notificationUuid: activeNotif.notification_uuid,
      });
    }
  }, [activeNotif, mutate, userUuid]);

  return (
    <DrawerOrModal
      open={!!activeNotif}
      onOpenChange={closeNotifDetail}
      title={
        <div className="flex w-full justify-between">
          <div>
            <div className="text-xl font-bold text-primary">
              {activeNotif?.title}
            </div>
            <div className="mt-1.5 text-xs font-bold text-muted-foreground">
              {activeNotif?.created_at
                ? formatDate(activeNotif?.created_at)
                : ""}
            </div>
          </div>
          <button
            type="button"
            onClick={closeNotifDetail}
            className="flex h-6! w-6! items-center justify-center border-none! text-foreground transition-colors outline-none"
            aria-label="بستن"
            autoFocus={false}
            data-attr="notif-detail-modal-close-btn-close-notification"
            id="notif-detail-modal-close-btn-close-notification"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
      }
      dialogContentClassName="max-w-[370px]"
      showCloseButton={false}
    >
      <div className="w-full pt-1">
        {!!activeNotif?.image_url && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- remote CMS URL; not in next.config images */}
            <img
              src={activeNotif?.image_url}
              alt="message-image"
              className="aspect-[1/0.55]! w-full! rounded-lg bg-background"
            />
          </>
        )}
        {isKycDocumentRejectionNotification(activeNotif) ? (
          <KycRejectionDetails
            fallback={activeNotif?.message}
            className={`w-full text-sm font-medium text-muted-foreground ${activeNotif?.image_url ? "mt-6" : "mt-1"}`}
          />
        ) : (
          <NotificationContent
            content={activeNotif?.message}
            className={`w-full text-sm font-medium text-muted-foreground ${activeNotif?.image_url ? "mt-6" : "mt-1"}`}
          />
        )}
        {!!activeNotif?.navigation_link && (
          <a
            href={activeNotif?.navigation_link}
            className="mt-6! inline-block w-full"
            data-attr="notif-detail-modal-cta-link-open-notification-target"
            id="notif-detail-modal-cta-link-open-notification-target"
          >
            <Button variant="default" className="w-full">
              مشاهده بیشتر
            </Button>
          </a>
        )}
        <Button
          variant="outline"
          className="mt-2.5 w-full"
          onClick={closeNotifDetail}
          data-attr="notif-detail-modal-back-btn-close-notification"
          id="notif-detail-modal-back-btn-close-notification"
        >
          بازگشت
        </Button>
      </div>
    </DrawerOrModal>
  );
};

export default NotificationDetailModal;
