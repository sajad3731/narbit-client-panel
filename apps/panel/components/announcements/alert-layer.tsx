"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { placeHost, resolveAnchorTarget } from "@/lib/announcements/placement";
import type { PlacedAlert } from "@/lib/announcements/selection";

/**
 * How long after a navigation (or a new alert set) an alert waits for its own
 * anchor before falling back to `page-top`. Pages mount anchors after their
 * data or auth gate resolves; without the wait an alert would flash at the
 * top and then jump.
 */
export const ANCHOR_GRACE_MS = 1500;

export const ALERT_HOST_ATTRIBUTE = "data-announcement-host";

interface HostGroup {
  /** `anchorKey|placement` of the *resolved* target (after any fallback). */
  target: string;
  host: HTMLElement;
  alerts: PlacedAlert[];
}

function createHost(target: string): HTMLElement {
  const host = document.createElement("div");
  host.setAttribute(ALERT_HOST_ATTRIBUTE, target);
  host.dir = "rtl";
  // Span the whole row when the anchor sits in a grid; ignored elsewhere.
  host.style.gridColumn = "1 / -1";
  host.className = "flex w-full flex-col gap-3";
  return host;
}

function signature(groups: readonly HostGroup[]): string {
  return groups
    .map((g) => `${g.target}:${g.alerts.map((a) => a.key).join(",")}`)
    .join(";");
}

interface AlertLayerProps {
  /** Already sorted by priority desc; order is kept within each host. */
  alerts: readonly PlacedAlert[];
  /** Page view id; the anchor grace period restarts when it changes. */
  viewId: number;
  renderAlert: (alert: PlacedAlert) => ReactNode;
}

/**
 * Puts each alert next to / inside its `[data-alert-anchor]` element through
 * a React portal (spec §6). One host element per resolved anchor + placement,
 * so alerts sharing a spot stack in priority order — including alerts that
 * only got there by falling back to `page-top`.
 *
 * Hosts are plain DOM nodes this layer owns. A MutationObserver re-resolves
 * targets (batched per animation frame) whenever the page re-renders: an
 * anchor that mounts late, moves, or is replaced by a re-render gets its host
 * moved back in place; a host React removed with its parent is re-inserted.
 */
export function AlertLayer({ alerts, viewId, renderAlert }: AlertLayerProps) {
  const [groups, setGroups] = useState<HostGroup[]>([]);
  const hostsRef = useRef(new Map<string, HTMLElement>());
  // Grace runs once per page view, not per alert-set change: a refetch or a
  // clock tick must not pull fallen-back alerts off the page for a moment.
  const graceRef = useRef({ viewId: -1, startedAt: 0 });

  useEffect(() => {
    const hosts = hostsRef.current;
    if (graceRef.current.viewId !== viewId) {
      graceRef.current = { viewId, startedAt: performance.now() };
    }
    const { startedAt } = graceRef.current;
    let frame = 0;

    const resolve = () => {
      frame = 0;
      const allowFallback = performance.now() - startedAt >= ANCHOR_GRACE_MS;
      const next = new Map<string, HostGroup>();

      for (const alert of alerts) {
        const target = resolveAnchorTarget(
          document,
          alert.anchorKey,
          alert.placement,
          allowFallback
        );
        if (!target) continue;
        const id = `${target.anchorKey}|${target.placement}`;
        let group = next.get(id);
        if (!group) {
          const host = hosts.get(id) ?? createHost(id);
          hosts.set(id, host);
          placeHost(host, target.anchor, target.placement);
          group = { target: id, host, alerts: [] };
          next.set(id, group);
        }
        group.alerts.push(alert);
      }

      for (const [id, host] of hosts) {
        if (next.has(id)) continue;
        host.remove();
        hosts.delete(id);
      }

      const nextGroups = [...next.values()];
      setGroups((prev) =>
        signature(prev) === signature(nextGroups) &&
        prev.every((g, i) => g.host === nextGroups[i]?.host)
          ? prev
          : nextGroups
      );
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(resolve);
    };

    // First pass on the next frame too: the page commit that brought these
    // alerts has painted by then, so most anchors already exist.
    schedule();
    if (!alerts.length) {
      return () => {
        if (frame) cancelAnimationFrame(frame);
      };
    }

    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true });
    const graceLeft = startedAt + ANCHOR_GRACE_MS - performance.now();
    const graceTimer =
      graceLeft > 0 ? window.setTimeout(schedule, graceLeft + 16) : 0;

    return () => {
      observer.disconnect();
      window.clearTimeout(graceTimer);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [alerts, viewId]);

  // Remove every host when the layer goes away (logout, preview exit).
  useEffect(() => {
    const hosts = hostsRef.current;
    return () => {
      for (const host of hosts.values()) host.remove();
      hosts.clear();
    };
  }, []);

  return (
    <>
      {groups.map((group) =>
        createPortal(group.alerts.map(renderAlert), group.host, group.target)
      )}
    </>
  );
}
