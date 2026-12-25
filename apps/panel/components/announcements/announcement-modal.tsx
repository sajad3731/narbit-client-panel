"use client";

import { useState } from "react";
import { X } from "lucide-react";
import {
  cn,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@narbit/uikit";
import { useIsMobile } from "@narbit/uikit/hooks/use-mobile";
import {
  isHttpsUrl,
  isRelativeAppPath,
  resolveActions,
  type ResolvedCommand,
} from "@/lib/announcements/commands";
import type { Announcement } from "@/lib/announcements/types";
import { AnnouncementIcon } from "./announcement-icons";
import { AnnouncementImage } from "./announcement-image";
import { AnnouncementMarkdown } from "./announcement-markdown";
import { AnnouncementActionButtons, variantStyle } from "./announcement-parts";

/** Modals carry at most two buttons (spec §4.3). */
const MAX_MODAL_ACTIONS = 2;

const FALLBACK_TITLE = "اطلاعیه";

interface AnnouncementModalProps {
  item: Announcement;
  onAction: (item: Announcement, command: ResolvedCommand) => void;
  onDismiss: (item: Announcement) => void;
}

/**
 * Centered dialog from the uikit mobile breakpoint (768px) up, bottom drawer
 * below it (spec §8). Mount with a `key` per announcement: the layout is
 * picked once on mount and kept, because swapping Dialog ↔ Drawer while open
 * remounts the Radix surface and fires a spurious close.
 *
 * The close (×) shows only when `is_dismissible`. Safety valve: a
 * non-dismissible modal whose buttons were all dropped (unknown command, bad
 * params) still gets a close button, so it can never trap the user.
 */
export function AnnouncementModal({
  item,
  onAction,
  onDismiss,
}: AnnouncementModalProps) {
  const isMobileNow = useIsMobile();
  const [isMobile] = useState(isMobileNow);

  const actions = resolveActions(item.actions, MAX_MODAL_ACTIONS);
  const canDismiss = item.is_dismissible || actions.length === 0;
  const style = variantStyle(item.variant_type);
  const imageUrl =
    item.image_url &&
    (isHttpsUrl(item.image_url) || isRelativeAppPath(item.image_url))
      ? item.image_url
      : null;

  const handleOpenChange = (open: boolean) => {
    if (!open && canDismiss) onDismiss(item);
  };
  const handleAction = (command: ResolvedCommand) => onAction(item, command);
  const preventClose = (event: Event) => {
    if (!canDismiss) event.preventDefault();
  };

  const title = (
    <span className={cn("flex items-center gap-2", !item.title && "sr-only")}>
      <AnnouncementIcon
        iconKey={item.icon_key}
        className={cn("size-5 shrink-0", style.icon)}
      />
      {item.title || FALLBACK_TITLE}
    </span>
  );

  // Above the title in both layouts (spec: image, title, text, buttons).
  // Spacing lives on the image box itself, so a failed load leaves no gap.
  const renderImage = (className?: string) =>
    imageUrl ? (
      <AnnouncementImage
        key={imageUrl}
        src={imageUrl}
        alt={item.title ?? ""}
        className={className}
      />
    ) : null;

  const body = (
    <div className="flex flex-col gap-4" dir="rtl">
      <AnnouncementMarkdown
        source={item.description_markdown}
        className="text-sm leading-7 text-muted-foreground"
      />
      <AnnouncementActionButtons
        actions={actions}
        onAction={handleAction}
        size="lg"
        className="flex-col-reverse sm:flex-row"
        buttonClassName="w-full sm:flex-1"
      />
    </div>
  );

  if (isMobile) {
    return (
      <Drawer open onOpenChange={handleOpenChange} dismissible={canDismiss}>
        <DrawerContent
          className="max-h-[85vh]"
          aria-describedby={undefined}
          data-announcement-uuid={item.announcement_uuid}
        >
          {canDismiss ? (
            // Sits in the drag-handle row, clear of the image and the title.
            <button
              type="button"
              aria-label="بستن"
              onClick={() => onDismiss(item)}
              className="absolute top-2 left-4 rounded-sm opacity-70 transition-opacity hover:opacity-100"
            >
              <X aria-hidden className="size-6" />
            </button>
          ) : null}
          {renderImage("mx-4 w-auto")}
          <DrawerHeader className="px-4 text-right">
            <DrawerTitle className="text-right">{title}</DrawerTitle>
          </DrawerHeader>
          <div className="flex-1 overflow-y-auto px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            {body}
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent
        className={cn(
          "max-w-md bg-background",
          !canDismiss && "[&>button]:hidden"
        )}
        aria-describedby={undefined}
        onInteractOutside={preventClose}
        onEscapeKeyDown={preventClose}
        data-announcement-uuid={item.announcement_uuid}
      >
        {/* Top margin keeps the dialog's own close (×) off the image. */}
        {renderImage(canDismiss ? "mt-8" : undefined)}
        <DialogHeader>
          <DialogTitle className="text-right">{title}</DialogTitle>
        </DialogHeader>
        {body}
      </DialogContent>
    </Dialog>
  );
}
