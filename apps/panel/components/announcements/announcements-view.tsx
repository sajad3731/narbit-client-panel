"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import type { ResolvedCommand } from "@/lib/announcements/commands";
import { announcementKey, type SeenStore } from "@/lib/announcements/frequency";
import { openExternalLink } from "@/lib/announcements/open-external";
import {
  rankModals,
  resolveModal,
  selectAlerts,
  type PlacedAlert,
} from "@/lib/announcements/selection";
import type { Announcement } from "@/lib/announcements/types";
import { AlertLayer } from "./alert-layer";
import { AnnouncementAlert } from "./announcement-alert";
import { AnnouncementModal } from "./announcement-modal";

interface PageView {
  /** Normalised pathname this view belongs to. */
  path: string;
  /** Increments on every navigation; scopes "shown in this view". */
  id: number;
  dismissed: ReadonlySet<string>;
  modalKey: string | null;
  modalClosed: boolean;
}

function nextView(path: string, previous?: PageView): PageView {
  return {
    path,
    id: (previous?.id ?? 0) + 1,
    dismissed: new Set(),
    modalKey: null,
    modalClosed: false,
  };
}

/** Open the existing support modal, which follows `?support=true`. */
function openSupport(router: ReturnType<typeof useRouter>) {
  const params = new URLSearchParams(window.location.search);
  params.set("support", "true");
  router.push(`${window.location.pathname}?${params}`, { scroll: false });
}

interface AnnouncementsViewProps {
  items: readonly Announcement[];
  /** Normalised `location.pathname`; a change starts a new page view. */
  pathname: string;
  nowMs: number;
  seenStore: SeenStore;
  /** Admin preview: no route/time/frequency filtering, commands are inert. */
  preview?: boolean;
  /** Preview wraps each alert in a drag handle. */
  wrapAlert?: (alert: PlacedAlert, node: ReactNode) => ReactNode;
}

/**
 * Renders the alerts and the (single) modal for the current page view. All
 * selection rules live in `lib/announcements/selection.ts`; this component
 * owns only the per-view memory (dismissals, the locked modal) and the
 * command side effects.
 */
export function AnnouncementsView({
  items,
  pathname,
  nowMs,
  seenStore,
  preview = false,
  wrapAlert,
}: AnnouncementsViewProps) {
  const router = useRouter();
  const [view, setView] = useState(() => nextView(pathname));

  const viewId = view.id;
  const isCurrentView = view.path === pathname;

  const ctx = useMemo(
    () => ({
      pathname,
      now: new Date(nowMs),
      isSeenBeforeView: (key: string) => seenStore.seenBefore(key, viewId),
      dismissed: view.dismissed,
      preview,
    }),
    [pathname, nowMs, seenStore, viewId, view.dismissed, preview]
  );

  const alerts = useMemo(() => selectAlerts(items, ctx), [items, ctx]);
  const ranked = useMemo(() => rankModals(items, ctx), [items, ctx]);
  const { modal, lockKey } = resolveModal(view, ranked);

  // Navigation starts a new page view: dismissals reset, the modal queue
  // advances. Adjusting state while rendering (not in an effect) keeps the
  // previous view's alerts from painting on the new page for a frame.
  if (!isCurrentView) {
    setView((prev) => nextView(pathname, prev));
  } else if (lockKey !== view.modalKey) {
    setView((prev) => ({ ...prev, modalKey: lockKey }));
  }

  // ONCE items count as seen as soon as they show.
  const onceShown = useMemo(() => {
    const keys = alerts
      .filter((a) => a.item.display_frequency_type === "ONCE")
      .map((a) => a.key);
    if (modal?.display_frequency_type === "ONCE")
      keys.push(announcementKey(modal));
    return keys.join("\n");
  }, [alerts, modal]);

  useEffect(() => {
    if (!isCurrentView || !onceShown) return;
    for (const key of onceShown.split("\n")) seenStore.add(key, viewId);
  }, [isCurrentView, onceShown, seenStore, viewId]);

  const dismiss = useCallback(
    (item: Announcement) => {
      const key = announcementKey(item);
      if (item.display_frequency_type === "ONCE") seenStore.add(key, viewId);
      setView((prev) => {
        const dismissed = new Set(prev.dismissed);
        dismissed.add(key);
        return {
          ...prev,
          dismissed,
          modalClosed: prev.modalClosed || item.announcement_type === "MODAL",
        };
      });
    },
    [seenStore, viewId]
  );

  const runCommand = useCallback(
    (item: Announcement, command: ResolvedCommand) => {
      if (command.type === "DISMISS") {
        dismiss(item);
        return;
      }
      if (preview) return;
      // A modal steps aside for whatever its button opens.
      if (item.announcement_type === "MODAL") dismiss(item);
      switch (command.type) {
        case "NAVIGATE":
          router.push(command.path);
          return;
        case "OPEN_EXTERNAL_LINK":
          openExternalLink(command.url);
          return;
        case "OPEN_SUPPORT":
          openSupport(router);
          return;
      }
    },
    [dismiss, preview, router]
  );

  const renderAlert = useCallback(
    (alert: PlacedAlert) => {
      const node = (
        <AnnouncementAlert
          key={alert.key}
          item={alert.item}
          onAction={runCommand}
          onDismiss={dismiss}
        />
      );
      return wrapAlert ? (
        <Fragment key={alert.key}>{wrapAlert(alert, node)}</Fragment>
      ) : (
        node
      );
    },
    [dismiss, runCommand, wrapAlert]
  );

  if (!isCurrentView) return null;

  return (
    <>
      <AlertLayer alerts={alerts} viewId={viewId} renderAlert={renderAlert} />
      {modal ? (
        <AnnouncementModal
          key={announcementKey(modal)}
          item={modal}
          onAction={runCommand}
          onDismiss={dismiss}
        />
      ) : null}
    </>
  );
}
