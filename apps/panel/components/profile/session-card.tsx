"use client";

import React from "react";
import {
  cn,
  AppleBrandIcon,
  WindowsBrandIcon,
  AndroidBrandIcon,
  GoogleChromeBrandIcon,
  FirefoxBrandIcon,
  SafariBrandIcon,
} from "@narbit/uikit";
import { Monitor, Smartphone } from "lucide-react";
import { type AuthSessionOutputDTOV1 } from "@narbit/data";
import { formatDate } from "@narbit/utils";

interface SessionCardProps {
  session: AuthSessionOutputDTOV1;
  onClick?: () => void;
  /** PostHog analytics id — see docs/ANALYTICS_IDS.md. */
  analyticsId?: string;
}

export const SessionCard = React.memo(function SessionCard({
  session,
  onClick,
  analyticsId,
}: SessionCardProps) {
  const content = (
    <div className="flex flex-col gap-2 border-b border-border py-3 last:border-0">
      <div className="flex flex-row-reverse items-center justify-between">
        <p
          className={cn(
            "text-sm font-bold",
            session.is_success ? "text-green-600" : "text-destructive"
          )}
        >
          {session.is_success ? "ورود موفق" : "ورود ناموفق"}
        </p>
        <div className="mt-0.5 flex shrink-0 items-center justify-center gap-1">
          {session.device_type === "desktop" ? (
            <Monitor className="h-4 w-4 text-muted-foreground" />
          ) : (
            <Smartphone className="h-4 w-4 text-muted-foreground" />
          )}
          {session.os_type === "Mac OS" ? (
            <AppleBrandIcon className="h-4 w-4 text-muted-foreground" />
          ) : session.os_type === "Windows" ? (
            <WindowsBrandIcon className="h-4 w-4 text-muted-foreground" />
          ) : (
            <AndroidBrandIcon className="h-4 w-4 text-muted-foreground" />
          )}
          {session.browser.startsWith("Chrome") ? (
            <GoogleChromeBrandIcon className="h-4 w-4 text-muted-foreground" />
          ) : session.browser.startsWith("Firefox") ? (
            <FirefoxBrandIcon className="h-4 w-4 text-muted-foreground" />
          ) : (
            <SafariBrandIcon className="h-4 w-4 text-muted-foreground" />
          )}
        </div>
      </div>
      <div className="flex flex-row-reverse items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">
          {formatDate(session.created_at)}
        </p>
        <p className="text-xs text-muted-foreground">{session.ip_address}</p>
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="w-full text-right"
        data-attr={analyticsId}
        id={analyticsId ? `${analyticsId}-${session.session_uuid}` : undefined}
      >
        {content}
      </button>
    );
  }

  return content;
});
