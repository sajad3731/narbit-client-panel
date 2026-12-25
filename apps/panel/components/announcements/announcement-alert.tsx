"use client";

import { createElement, memo, useEffect, useState } from "react";
import {
  AlertRtl,
  AlertRtlAction,
  AlertRtlBody,
  AlertRtlClose,
  AlertRtlDescription,
  AlertRtlIcon,
  AlertRtlTitle,
} from "@narbit/uikit";
import {
  resolveActions,
  type ResolvedCommand,
} from "@/lib/announcements/commands";
import type { Announcement } from "@/lib/announcements/types";
import { getAnnouncementIcon } from "./announcement-icons";
import { AnnouncementMarkdown } from "./announcement-markdown";
import { variantStyle } from "./announcement-parts";

/** Alerts carry at most one button (spec §4.3). */
const MAX_ALERT_ACTIONS = 1;

/** Matches the AlertRtl dismiss transition. */
export const ALERT_CLOSE_MS = 180;

interface AnnouncementAlertProps {
  item: Announcement;
  onAction: (item: Announcement, command: ResolvedCommand) => void;
  onDismiss: (item: Announcement) => void;
  className?: string;
}

export const AnnouncementAlert = memo(function AnnouncementAlert({
  item,
  onAction,
  onDismiss,
  className,
}: AnnouncementAlertProps) {
  const [closing, setClosing] = useState(false);
  const icon = getAnnouncementIcon(item.icon_key);
  const actions = resolveActions(item.actions, MAX_ALERT_ACTIONS);

  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(() => onDismiss(item), ALERT_CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [closing, item, onDismiss]);

  return (
    <AlertRtl
      variant={variantStyle(item.variant_type).alert}
      closing={closing}
      data-announcement-uuid={item.announcement_uuid}
      className={className}
    >
      {icon ? <AlertRtlIcon>{createElement(icon)}</AlertRtlIcon> : null}
      <AlertRtlBody>
        {item.title ? <AlertRtlTitle>{item.title}</AlertRtlTitle> : null}
        {item.description_markdown.trim() ? (
          <AlertRtlDescription>
            <AnnouncementMarkdown source={item.description_markdown} />
          </AlertRtlDescription>
        ) : null}
      </AlertRtlBody>
      {actions.map(({ action, command }) => (
        <AlertRtlAction
          key={action.action_order}
          onClick={() => onAction(item, command)}
        >
          {action.label}
        </AlertRtlAction>
      ))}
      {item.is_dismissible ? (
        <AlertRtlClose onClick={() => setClosing(true)} />
      ) : null}
    </AlertRtl>
  );
});
