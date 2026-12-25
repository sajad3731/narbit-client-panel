import {
  ALERT_ANCHOR,
  ALERT_ANCHOR_ATTRIBUTE,
  CONTAINER_ANCHOR_KEYS,
} from "./anchor-keys";
import type { AnnouncementPlacementType } from "./types";

/**
 * DOM side of alert positioning: find an anchor, put a host element next to
 * or inside it, and (admin preview) turn a drop point into anchor + placement.
 */

function isRendered(element: Element): boolean {
  return element.getClientRects().length > 0;
}

/**
 * The anchor element for `key`, preferring one that is rendered: some blocks
 * exist twice with one copy hidden per breakpoint (e.g. the dashboard KYC
 * card). Compares the attribute value instead of building a selector, so a
 * key from the API can never be interpreted as CSS.
 */
export function findAnchor(root: ParentNode, key: string): Element | null {
  let fallback: Element | null = null;
  for (const element of root.querySelectorAll(`[${ALERT_ANCHOR_ATTRIBUTE}]`)) {
    if (element.getAttribute(ALERT_ANCHOR_ATTRIBUTE) !== key) continue;
    if (isRendered(element)) return element;
    fallback ??= element;
  }
  return fallback;
}

export interface AnchorTarget {
  anchor: Element;
  anchorKey: string;
  placement: AnnouncementPlacementType;
  /** True when the requested anchor was missing and `page-top` stood in. */
  fellBack: boolean;
}

/**
 * Where an alert goes right now. A missing anchor falls back to the
 * `page-top` slot (inside, at the end); a page without even that falls back
 * to the first `<main>`, then `<body>`, so an alert is never dropped.
 *
 * `allowFallback = false` returns null instead of falling back — used for a
 * short grace period after navigation while the page is still mounting its
 * anchors, so alerts do not flash at the top and then jump.
 */
export function resolveAnchorTarget(
  root: Document,
  anchorKey: string,
  placement: AnnouncementPlacementType,
  allowFallback: boolean
): AnchorTarget | null {
  const anchor = findAnchor(root, anchorKey);
  // BEFORE / AFTER need a parent to insert into; PREPEND / APPEND do not.
  const inside = placement === "PREPEND" || placement === "APPEND";
  if (anchor && (inside || anchor.parentNode)) {
    return { anchor, anchorKey, placement, fellBack: false };
  }
  if (!allowFallback) return null;

  const pageTop = findAnchor(root, ALERT_ANCHOR.PAGE_TOP);
  if (pageTop) {
    return {
      anchor: pageTop,
      anchorKey: ALERT_ANCHOR.PAGE_TOP,
      placement: "APPEND",
      fellBack: anchorKey !== ALERT_ANCHOR.PAGE_TOP,
    };
  }
  const last = root.querySelector("main") ?? root.body;
  return {
    anchor: last,
    anchorKey: ALERT_ANCHOR.PAGE_TOP,
    placement: "PREPEND",
    fellBack: true,
  };
}

export function isHostPlaced(
  host: Element,
  anchor: Element,
  placement: AnnouncementPlacementType
): boolean {
  if (!host.isConnected) return false;
  switch (placement) {
    case "BEFORE":
      return host.nextSibling === anchor;
    case "AFTER":
      return anchor.nextSibling === host;
    case "PREPEND":
      return anchor.firstChild === host;
    case "APPEND":
      return anchor.lastChild === host;
  }
}

/** Move `host` to its spot; a no-op when already there. */
export function placeHost(
  host: Element,
  anchor: Element,
  placement: AnnouncementPlacementType
): void {
  if (isHostPlaced(host, anchor, placement)) return;
  switch (placement) {
    case "BEFORE":
      anchor.parentNode?.insertBefore(host, anchor);
      return;
    case "AFTER":
      anchor.parentNode?.insertBefore(host, anchor.nextSibling);
      return;
    case "PREPEND":
      anchor.insertBefore(host, anchor.firstChild);
      return;
    case "APPEND":
      anchor.appendChild(host);
      return;
  }
}

// ── Admin preview: drop point → anchor + placement ──────────────────────────

export interface AnchorBox {
  key: string;
  rect: { top: number; left: number; right: number; bottom: number };
}

export interface DropResult {
  anchorKey: string;
  placement: AnnouncementPlacementType;
  /** Box of the chosen anchor, for the drop indicator. */
  rect: AnchorBox["rect"];
}

/** Band at the top/bottom edge of a container that still means BEFORE/AFTER. */
const CONTAINER_EDGE_PX = 12;

function contains(rect: AnchorBox["rect"], x: number, y: number): boolean {
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

function area(rect: AnchorBox["rect"]): number {
  return (
    Math.max(0, rect.right - rect.left) * Math.max(0, rect.bottom - rect.top)
  );
}

function distance(rect: AnchorBox["rect"], x: number, y: number): number {
  const dx = Math.max(rect.left - x, 0, x - rect.right);
  const dy = Math.max(rect.top - y, 0, y - rect.bottom);
  return Math.hypot(dx, dy);
}

/**
 * Pure: the anchor under the pointer (innermost = smallest box), else the
 * nearest one. Before/after by the pointer's side of the box's vertical
 * centre. Inside a container anchor (away from its edges) the pointer's half
 * picks PREPEND (top) or APPEND (bottom). Null when there is no anchor.
 */
export function computeDrop(
  boxes: readonly AnchorBox[],
  x: number,
  y: number,
  isContainer: (key: string) => boolean = (key) =>
    CONTAINER_ANCHOR_KEYS.has(key)
): DropResult | null {
  const visible = boxes.filter(
    (box) => area(box.rect) > 0 || isContainer(box.key)
  );
  if (!visible.length) return null;

  const under = visible
    .filter((box) => contains(box.rect, x, y))
    .sort((a, b) => area(a.rect) - area(b.rect))[0];

  const target =
    under ??
    visible.reduce((best, box) =>
      distance(box.rect, x, y) < distance(best.rect, x, y) ? box : best
    );

  const { rect } = target;
  const middle = (rect.top + rect.bottom) / 2;
  const upper = y < middle;

  if (under && isContainer(target.key)) {
    const nearEdge =
      y - rect.top <= CONTAINER_EDGE_PX || rect.bottom - y <= CONTAINER_EDGE_PX;
    if (!nearEdge) {
      return {
        anchorKey: target.key,
        placement: upper ? "PREPEND" : "APPEND",
        rect,
      };
    }
  }
  return { anchorKey: target.key, placement: upper ? "BEFORE" : "AFTER", rect };
}

/** Rects of every rendered anchor in `root`, for `computeDrop`. */
export function collectAnchorBoxes(root: ParentNode): AnchorBox[] {
  const boxes: AnchorBox[] = [];
  for (const element of root.querySelectorAll(`[${ALERT_ANCHOR_ATTRIBUTE}]`)) {
    const key = element.getAttribute(ALERT_ANCHOR_ATTRIBUTE);
    if (!key || !isRendered(element)) continue;
    const { top, left, right, bottom } = element.getBoundingClientRect();
    boxes.push({ key, rect: { top, left, right, bottom } });
  }
  return boxes;
}
