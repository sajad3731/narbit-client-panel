"use client";

import React from "react";
import { ChevronLeft } from "lucide-react";
import { type UserEventOutputDTOV1 } from "@narbit/data";
import { formatDate } from "@narbit/utils";
interface ActivityCardProps {
  event: UserEventOutputDTOV1;
  onClick?: () => void;
  /** PostHog analytics id — see docs/ANALYTICS_IDS.md. */
  analyticsId?: string;
}

export const ActivityCard = React.memo(function ActivityCard({
  event,
  onClick,
  analyticsId,
}: ActivityCardProps) {
  const label = event.event_meta.title;

  const content = (
    <div
      dir="rtl"
      className="flex items-center justify-between gap-3 border-b border-border py-3 last:border-0"
    >
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <span className="text-sm text-muted-foreground">
          {formatDate(event.created_at)}
        </span>
      </div>
      <ChevronLeft className="h-4 w-4 stroke-1 text-muted-foreground" />
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="w-full text-right"
        data-attr={analyticsId}
        id={analyticsId ? `${analyticsId}-${event.event_uuid}` : undefined}
      >
        {content}
      </button>
    );
  }

  return content;
});
