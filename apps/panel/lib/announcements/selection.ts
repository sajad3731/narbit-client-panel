import { ALERT_ANCHOR } from "./anchor-keys";
import { announcementKey } from "./frequency";
import { matchAnnouncementRoute } from "./route-match";
import { isAnnouncementActive } from "./schedule";
import type {
  Announcement,
  AnnouncementPlacementType,
  AnnouncementRoute,
} from "./types";

/**
 * Which announcements a page view shows (spec §8 "Client behaviour").
 *
 * A *page view* starts on every pathname change and lasts until the next one.
 * Within a view:
 * - `ONCE` items are gated on whether they had been seen *before the view
 *   started* (`isSeenBeforeView`), so writing the key when the item first
 *   shows does not make it vanish on the next re-render or refetch.
 * - dismissals hide an item for the rest of the view (`dismissed`).
 * - one modal at most; once it closes, no other modal opens until the next
 *   view (the rest stay queued for later views).
 */

const PLACEMENTS: ReadonlySet<string> = new Set([
  "BEFORE",
  "AFTER",
  "PREPEND",
  "APPEND",
]);

export interface SelectionContext {
  pathname: string;
  now: Date;
  /** ONCE gate: was this key stored before the current page view began? */
  isSeenBeforeView: (key: string) => boolean;
  /** Keys dismissed during the current page view. */
  dismissed: ReadonlySet<string>;
  /** Admin preview: show the draft regardless of route, time and frequency. */
  preview?: boolean;
}

export interface PlacedAlert {
  key: string;
  item: Announcement;
  anchorKey: string;
  placement: AnnouncementPlacementType;
}

function isPlacement(value: unknown): value is AnnouncementPlacementType {
  return typeof value === "string" && PLACEMENTS.has(value);
}

/**
 * Route anchor, else the announcement default, else the `page-top` slot.
 * A missing placement on a named anchor means "above it"; on `page-top` the
 * alert goes inside the (empty) slot.
 */
export function resolveAlertPosition(
  item: Pick<Announcement, "default_anchor_key" | "default_placement_type">,
  route: AnnouncementRoute | null
): { anchorKey: string; placement: AnnouncementPlacementType } {
  const pick = (
    anchorKey: string | null | undefined,
    placement: unknown
  ): { anchorKey: string; placement: AnnouncementPlacementType } | null => {
    if (!anchorKey) return null;
    if (isPlacement(placement)) return { anchorKey, placement };
    return {
      anchorKey,
      placement: anchorKey === ALERT_ANCHOR.PAGE_TOP ? "APPEND" : "BEFORE",
    };
  };
  return (
    pick(route?.anchor_key, route?.placement_type) ??
    pick(item.default_anchor_key, item.default_placement_type) ?? {
      anchorKey: ALERT_ANCHOR.PAGE_TOP,
      placement: "APPEND",
    }
  );
}

interface Eligible {
  key: string;
  item: Announcement;
  route: AnnouncementRoute | null;
}

function eligible(
  items: readonly Announcement[],
  type: Announcement["announcement_type"],
  ctx: SelectionContext
): Eligible[] {
  const result: Eligible[] = [];
  for (const item of items) {
    if (item.announcement_type !== type) continue;
    const key = announcementKey(item);
    if (ctx.dismissed.has(key)) continue;

    if (ctx.preview) {
      const match = matchAnnouncementRoute(item, ctx.pathname);
      result.push({ key, item, route: match.matched ? match.route : null });
      continue;
    }

    if (!isAnnouncementActive(item, ctx.now)) continue;
    if (item.display_frequency_type === "ONCE" && ctx.isSeenBeforeView(key)) {
      continue;
    }
    const match = matchAnnouncementRoute(item, ctx.pathname);
    if (!match.matched) continue;
    result.push({ key, item, route: match.route });
  }
  return result;
}

/**
 * Priority desc. Ties keep the backend order — the DTO carries no creation
 * time, so "newest first" relies on the server sorting newest first (OQ-1).
 */
function byPriority(a: Eligible, b: Eligible): number {
  return (b.item.priority ?? 0) - (a.item.priority ?? 0);
}

/** Alerts for this view, highest priority first. */
export function selectAlerts(
  items: readonly Announcement[],
  ctx: SelectionContext
): PlacedAlert[] {
  return eligible(items, "ALERT", ctx)
    .sort(byPriority)
    .map(({ key, item, route }) => ({
      key,
      item,
      ...resolveAlertPosition(item, route),
    }));
}

/** Modals this view may show, best candidate first. */
export function rankModals(
  items: readonly Announcement[],
  ctx: SelectionContext
): Announcement[] {
  return eligible(items, "MODAL", ctx)
    .sort(byPriority)
    .map(({ item }) => item);
}

export interface ModalViewState {
  /** Modal locked for this view (stays even if a higher one arrives later). */
  modalKey: string | null;
  /** A modal was shown and closed in this view; open nothing else. */
  modalClosed: boolean;
}

/**
 * The modal to show now, plus the key to lock for the rest of the view.
 * Returns `lockKey !== state.modalKey` when the caller should store a new lock.
 */
export function resolveModal(
  state: ModalViewState,
  ranked: readonly Announcement[]
): { modal: Announcement | null; lockKey: string | null } {
  if (state.modalClosed) return { modal: null, lockKey: state.modalKey };
  if (state.modalKey) {
    // A locked modal that dropped out (expired, removed by a refetch) closes;
    // the next candidate waits for the next page view.
    const locked = ranked.find((m) => announcementKey(m) === state.modalKey);
    return { modal: locked ?? null, lockKey: state.modalKey };
  }
  const first = ranked[0] ?? null;
  return { modal: first, lockKey: first ? announcementKey(first) : null };
}
