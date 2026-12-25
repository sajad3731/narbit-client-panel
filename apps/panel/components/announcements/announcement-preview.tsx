"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@narbit/uikit";
import {
  ALERT_ANCHOR_ATTRIBUTE,
  ALERT_ANCHOR,
} from "@/lib/announcements/anchor-keys";
import { noopSeenStore } from "@/lib/announcements/frequency";
import {
  collectAnchorBoxes,
  computeDrop,
  type DropResult,
} from "@/lib/announcements/placement";
import {
  createPreviewChannel,
  type PreviewChannel,
} from "@/lib/announcements/preview-messages";
import { PREVIEW_MESSAGE } from "@/lib/announcements/preview-protocol";
import type { PlacedAlert } from "@/lib/announcements/selection";
import type { Announcement } from "@/lib/announcements/types";
import { ALERT_HOST_ATTRIBUTE } from "./alert-layer";
import { AnnouncementsView } from "./announcements-view";

/** Pointer travel before a press on the alert counts as a drag. */
const DRAG_THRESHOLD_PX = 4;

const PREVIEW_STYLE = `
[${ALERT_ANCHOR_ATTRIBUTE}] {
  outline: 2px dashed rgb(59 130 246 / 0.7) !important;
  outline-offset: 2px;
}
[${ALERT_ANCHOR_ATTRIBUTE}="${ALERT_ANCHOR.PAGE_TOP}"] {
  display: block !important;
  min-height: 24px;
}
[${ALERT_HOST_ATTRIBUTE}] { outline: none !important; }
`;

/** Draft placed where the admin last dropped it, on whatever route this is. */
function applyPosition(
  draft: Announcement,
  position: DropResult | null
): Announcement {
  if (!position) return draft;
  return {
    ...draft,
    route_scope_type: "ALL",
    routes: [],
    default_anchor_key: position.anchorKey,
    default_placement_type: position.placement,
  };
}

interface AnnouncementPreviewProps {
  adminOrigin: string;
  pathname: string;
}

/**
 * Admin preview (spec §6). Active only when `?announcement_preview=1` and the
 * page is framed by `NARBIT_ADMIN_PANEL_ORIGIN` (checked by the provider).
 *
 * Fetches nothing and stores nothing. Waits for
 * `ANNOUNCEMENT_PREVIEW_INIT` from the admin origin, answers
 * `ANNOUNCEMENT_PREVIEW_READY`, renders the draft, outlines every anchor and
 * lets the admin drag an alert onto one; the drop is posted back as
 * `ANNOUNCEMENT_PREVIEW_DROP { anchor_key, placement }`.
 */
export function AnnouncementPreview({
  adminOrigin,
  pathname,
}: AnnouncementPreviewProps) {
  const [draft, setDraft] = useState<{
    item: Announcement;
    init: number;
  } | null>(null);
  const [position, setPosition] = useState<DropResult | null>(null);
  const channelRef = useRef<PreviewChannel | null>(null);

  useEffect(() => {
    const channel = createPreviewChannel({
      adminOrigin,
      parent: window.parent,
      onDraft: (item) => {
        setDraft((prev) => ({ item, init: (prev?.init ?? 0) + 1 }));
        setPosition(null);
      },
    });
    channelRef.current = channel;
    const onMessage = (event: MessageEvent) => channel.onMessage(event);
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("message", onMessage);
      channelRef.current = null;
    };
  }, [adminOrigin]);

  useEffect(() => {
    const style = document.createElement("style");
    style.setAttribute("data-announcement-preview", "");
    style.textContent = PREVIEW_STYLE;
    document.head.appendChild(style);
    return () => style.remove();
  }, []);

  const handleDrop = useCallback((result: DropResult | null) => {
    const channel = channelRef.current;
    if (!result) {
      channel?.post({ type: PREVIEW_MESSAGE.ERROR, reason: "NO_ANCHOR_FOUND" });
      return;
    }
    setPosition(result);
    channel?.post({
      type: PREVIEW_MESSAGE.DROP,
      anchor_key: result.anchorKey,
      placement: result.placement,
    });
  }, []);

  const wrapAlert = useCallback(
    (_alert: PlacedAlert, node: ReactNode) => (
      <PreviewDraggable onDrop={handleDrop}>{node}</PreviewDraggable>
    ),
    [handleDrop]
  );

  const items = useMemo(
    () => (draft ? [applyPosition(draft.item, position)] : []),
    [draft, position]
  );

  if (!draft) return null;

  return (
    <AnnouncementsView
      // A new INIT is a fresh view: an earlier dismissal must not hide it.
      key={draft.init}
      items={items}
      pathname={pathname}
      nowMs={0}
      seenStore={noopSeenStore}
      preview
      wrapAlert={wrapAlert}
    />
  );
}

interface DragState {
  startX: number;
  startY: number;
  x: number;
  y: number;
  offsetX: number;
  offsetY: number;
  width: number;
  moved: boolean;
}

function PreviewDraggable({
  children,
  onDrop,
}: {
  children: ReactNode;
  onDrop: (result: DropResult | null) => void;
}) {
  const [drag, setDrag] = useState<DragState | null>(null);
  const [candidate, setCandidate] = useState<DropResult | null>(null);

  const dropAt = (x: number, y: number) =>
    computeDrop(collectAnchorBoxes(document), x, y);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const rect = event.currentTarget.getBoundingClientRect();
    setDrag({
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
      width: rect.width,
      moved: false,
    });
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag) return;
    const { clientX: x, clientY: y } = event;
    const moved =
      drag.moved ||
      Math.hypot(x - drag.startX, y - drag.startY) > DRAG_THRESHOLD_PX;
    setDrag({ ...drag, x, y, moved });
    setCandidate(moved ? dropAt(x, y) : null);
  };

  const finish = (
    event: ReactPointerEvent<HTMLDivElement>,
    commit: boolean
  ) => {
    if (!drag) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    const wasDrag = drag.moved;
    setDrag(null);
    setCandidate(null);
    if (commit && wasDrag) onDrop(dropAt(event.clientX, event.clientY));
  };

  const dragging = drag?.moved ? drag : null;

  return (
    <>
      <div
        data-announcement-preview-drag=""
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(event) => finish(event, true)}
        onPointerCancel={(event) => finish(event, false)}
        className={cn(
          "cursor-grab touch-none select-none",
          dragging && "cursor-grabbing opacity-40"
        )}
      >
        {/* Buttons and links are inert while positioning. */}
        <div className="pointer-events-none">{children}</div>
      </div>
      {dragging
        ? createPortal(
            <div
              aria-hidden
              className="pointer-events-none fixed z-[9999] opacity-90 shadow-xl"
              style={{
                left: dragging.x - dragging.offsetX,
                top: dragging.y - dragging.offsetY,
                width: dragging.width,
              }}
            >
              {children}
            </div>,
            document.body
          )
        : null}
      {dragging && candidate
        ? createPortal(<DropIndicator drop={candidate} />, document.body)
        : null}
    </>
  );
}

function DropIndicator({ drop }: { drop: DropResult }) {
  const { rect, placement } = drop;
  const width = rect.right - rect.left;
  const inside = placement === "PREPEND" || placement === "APPEND";
  const lineTop =
    placement === "BEFORE" || placement === "PREPEND" ? rect.top : rect.bottom;

  return (
    <>
      {inside ? (
        <div
          aria-hidden
          className="pointer-events-none fixed z-[9998] rounded-md border-2 border-blue-500 bg-blue-500/10"
          style={{
            left: rect.left,
            top: rect.top,
            width,
            height: rect.bottom - rect.top,
          }}
        />
      ) : null}
      <div
        aria-hidden
        className="pointer-events-none fixed z-[9998] h-1 rounded-full bg-blue-500"
        style={{ left: rect.left, top: lineTop - 2, width }}
      />
      <div
        aria-hidden
        dir="ltr"
        className="pointer-events-none fixed z-[9998] rounded bg-blue-600 px-2 py-0.5 font-mono text-xs text-white"
        style={{ left: rect.left, top: Math.max(0, lineTop - 24) }}
      >
        {drop.anchorKey} · {placement}
      </div>
    </>
  );
}
