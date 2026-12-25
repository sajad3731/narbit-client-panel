import { type NotificationOutputDTOV1 } from "@narbit/data";
import { formatDate } from "@narbit/utils";
import {
  ArrowLeftRight,
  Bell,
  ChevronLeft,
  Newspaper,
  Shield,
  Wallet,
} from "lucide-react";
import { type ReactNode } from "react";
import { isKycDocumentRejectionNotification } from "@/components/profile";
import NotificationContent from "./NotificationContent";
import { KycRejectionPreview } from "./kyc-rejection-details";

//todo-move to utils
function smartDate(dateInput: string | Date): string {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const MS_IN_24H = 24 * 60 * 60 * 1000;

  if (diffMs < 0) {
    // Future date — fall back to formatDate
    return formatDate(date.toISOString());
  }

  if (diffMs < MS_IN_24H) {
    if (diffSeconds < 60) {
      return "همین الان";
    } else if (diffMinutes < 60) {
      return `${diffMinutes} دقیقه پیش`;
    } else {
      return `${diffHours} ساعت پیش`;
    }
  }

  return formatDate(date.toISOString(), { day: "numeric", month: "long" });
}

interface NotifItem {
  info: NotificationOutputDTOV1;
  openNotifDetailHandler: (value: NotificationOutputDTOV1) => void;
  isSectionEnd?: boolean;
}

const getNotifByCategory = (category: string, isRead: boolean): ReactNode => {
  switch (category) {
    case "NEWS":
      return (
        <Newspaper
          className={`h-5 w-5 ${!isRead ? "text-orange-600" : "text-muted-foreground"}`}
        />
      );
    case "GENERAL":
      return (
        <Bell
          className={`h-5 w-5 ${!isRead ? "text-orange-600" : "text-muted-foreground"}`}
        />
      );
    case "SECURITY":
      return (
        <Shield
          className={`h-5 w-5 ${!isRead ? "text-orange-600" : "text-muted-foreground"}`}
        />
      );

    case "ASSET":
      return (
        <Wallet
          className={`h-5 w-5 ${!isRead ? "text-orange-600" : "text-muted-foreground"}`}
        />
      );

    //todo-icon
    case "TRADE":
      return (
        <ArrowLeftRight
          className={`h-5 w-5 ${!isRead ? "text-orange-600" : "text-muted-foreground"}`}
        />
      );

    default:
      return (
        <Bell
          className={`h-5 w-5 ${!isRead ? "text-orange-600" : "text-muted-foreground"}`}
        />
      );
  }
};

const NotifItem = ({
  info,
  openNotifDetailHandler,
  isSectionEnd = false,
}: NotifItem) => {
  return (
    <div
      className={`flex w-full cursor-pointer items-center gap-x-2 py-6 ${isSectionEnd ? "" : "border-b border-border"}`}
      onClick={() => {
        openNotifDetailHandler(info);
      }}
      data-attr="notif-list-item-open-notification-detail"
      id={`notif-list-item-open-notification-detail-${info.notification_uuid}`}
      data-ph-capture-attribute-category={info.category_type}
    >
      <div className="flex flex-1 items-center gap-x-2">
        <div className="relative h-9 w-9 shrink-0">
          <div className="flex h-full w-full items-center justify-center rounded-full bg-primary-foreground">
            {getNotifByCategory(info.category_type, info.is_read)}
          </div>
          {!info.is_read && (
            <span
              className="absolute top-0.5 right-0.5 h-2 w-2 rounded-full bg-orange-600"
              aria-hidden
            />
          )}
        </div>

        <div className="flex-1">
          <div className="text-sm font-bold text-foreground">{info.title}</div>
          {isKycDocumentRejectionNotification(info) ? (
            <KycRejectionPreview
              fallback={info.message}
              className="mt-1.5 text-xs font-medium text-muted-foreground"
            />
          ) : (
            <NotificationContent
              content={info.message}
              lineClamp={2}
              className="mt-1.5 text-xs font-medium text-muted-foreground"
            />
          )}
          <div className="mt-1.5 text-xs font-medium text-muted-foreground">
            {smartDate(
              info.created_at.endsWith("Z")
                ? info.created_at
                : info.created_at.concat("Z")
            )}
          </div>
        </div>
      </div>

      <ChevronLeft className="h-5 w-5 text-muted-foreground" />
    </div>
  );
};

export default NotifItem;
