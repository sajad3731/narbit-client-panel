import type { Announcement, AnnouncementPlacementType } from "./types";

/**
 * postMessage contract between the admin panel and this app for the
 * announcement preview (spec §6).
 *
 *   admin → panel  { type: "ANNOUNCEMENT_PREVIEW_INIT", announcement }
 *   panel → admin  { type: "ANNOUNCEMENT_PREVIEW_READY" }
 *   panel → admin  { type: "ANNOUNCEMENT_PREVIEW_DROP", anchor_key, placement }
 *   panel → admin  { type: "ANNOUNCEMENT_PREVIEW_ERROR", reason }
 *
 * Inbound messages count only when `event.origin` is the admin origin AND
 * `event.source` is the framing window. Outbound messages always name the
 * admin origin as `targetOrigin`, never `*`.
 */

export const PREVIEW_QUERY_PARAM = "announcement_preview";

export const PREVIEW_MESSAGE = {
  INIT: "ANNOUNCEMENT_PREVIEW_INIT",
  READY: "ANNOUNCEMENT_PREVIEW_READY",
  DROP: "ANNOUNCEMENT_PREVIEW_DROP",
  ERROR: "ANNOUNCEMENT_PREVIEW_ERROR",
} as const;

export type PreviewErrorReason = "INVALID_ANNOUNCEMENT" | "NO_ANCHOR_FOUND";

export type PreviewOutboundMessage =
  | { type: typeof PREVIEW_MESSAGE.READY }
  | {
      type: typeof PREVIEW_MESSAGE.DROP;
      anchor_key: string;
      placement: AnnouncementPlacementType;
    }
  | { type: typeof PREVIEW_MESSAGE.ERROR; reason: PreviewErrorReason };

export function isPreviewRequested(search: string): boolean {
  return new URLSearchParams(search).get(PREVIEW_QUERY_PARAM) === "1";
}

/**
 * Whether this window is framed by `adminOrigin`.
 *
 * `location.ancestorOrigins` (Chromium, WebKit) answers exactly. Firefox has
 * no equivalent readable from inside the frame, so there a framed window is
 * accepted provisionally: nothing renders until an INIT message arrives, and
 * that message must come from `adminOrigin` and the parent window. CSP
 * `frame-ancestors` independently stops any other origin from framing us.
 */
export function isFramedByAdmin(win: Window, adminOrigin: string): boolean {
  if (win.parent === win) return false;
  const ancestors = win.location.ancestorOrigins;
  if (ancestors && ancestors.length > 0) return ancestors[0] === adminOrigin;
  return true;
}

export function isTrustedPreviewEvent(
  event: Pick<MessageEvent, "origin" | "source">,
  adminOrigin: string,
  parent: Window
): boolean {
  return event.origin === adminOrigin && event.source === parent;
}

const TYPES: ReadonlySet<string> = new Set(["ALERT", "MODAL"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Accepts a draft as the admin panel has it: unsaved drafts have no uuid or
 * `content_version` yet, so those get placeholders. Only the fields needed to
 * render are required; anything malformed returns null (→ ERROR reply).
 */
export function parsePreviewAnnouncement(raw: unknown): Announcement | null {
  if (!isRecord(raw)) return null;
  if (
    typeof raw.announcement_type !== "string" ||
    !TYPES.has(raw.announcement_type)
  ) {
    return null;
  }
  if (typeof raw.description_markdown !== "string") return null;

  const draft = raw as Partial<Announcement>;
  return {
    ...draft,
    announcement_uuid:
      typeof draft.announcement_uuid === "string" && draft.announcement_uuid
        ? draft.announcement_uuid
        : "preview",
    announcement_type:
      draft.announcement_type as Announcement["announcement_type"],
    variant_type:
      typeof draft.variant_type === "string" ? draft.variant_type : "INFO",
    description_markdown: draft.description_markdown as string,
    is_dismissible: draft.is_dismissible !== false,
    priority: typeof draft.priority === "number" ? draft.priority : 0,
    display_frequency_type: "EVERY_TIME",
    content_version:
      typeof draft.content_version === "number" ? draft.content_version : 0,
    route_scope_type:
      draft.route_scope_type === "SPECIFIC" ? "SPECIFIC" : "ALL",
    routes: Array.isArray(draft.routes) ? draft.routes : [],
    actions: Array.isArray(draft.actions) ? draft.actions : [],
  };
}

export function parsePreviewInit(data: unknown): {
  announcement: Announcement | null;
} | null {
  if (!isRecord(data) || data.type !== PREVIEW_MESSAGE.INIT) return null;
  return { announcement: parsePreviewAnnouncement(data.announcement) };
}
