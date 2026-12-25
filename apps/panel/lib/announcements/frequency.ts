import type { Announcement } from "./types";

/**
 * "Show once" bookkeeping (spec §8). The key carries `content_version`, so an
 * admin edit that changes what users see (title, text, icon, image, variant,
 * actions) shows the announcement again; schedule or audience edits do not.
 *
 * Only `ONCE` items are ever written. `EVERY_TIME` items show on every
 * matching page view and their dismissals live in memory for that view only.
 */

export const ANNOUNCEMENT_STORAGE_PREFIX = "announcement:";

export function announcementKey(
  item: Pick<Announcement, "announcement_uuid" | "content_version">
): string {
  return `${ANNOUNCEMENT_STORAGE_PREFIX}${item.announcement_uuid}:${item.content_version}`;
}

export interface SeenStore {
  /**
   * True when `key` was stored before page view `viewId` began. A key stored
   * *during* `viewId` (the item just showed) still reads false for that view,
   * so the item stays up until the user navigates away.
   */
  seenBefore(key: string, viewId: number): boolean;
  add(key: string, viewId: number): void;
}

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function defaultStorage(): StorageLike | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * localStorage-backed store. Every access is guarded: storage can be missing
 * or throw (Safari private mode, blocked site data, quota). A store that
 * cannot write still remembers for the life of the tab, so a ONCE item does
 * not reappear on every navigation just because storage is unavailable.
 * Reads are cached; this store is the only writer for these keys.
 */
export function createSeenStore(
  getStorage: () => StorageLike | null = defaultStorage
): SeenStore {
  /** key → view that stored it in this tab (-1: stored by an earlier load). */
  const known = new Map<string, number>();
  const missing = new Set<string>();

  const storedIn = (key: string): number | undefined => {
    const view = known.get(key);
    if (view !== undefined || missing.has(key)) return view;
    let stored = false;
    try {
      stored = getStorage()?.getItem(key) != null;
    } catch {
      // Unreadable storage counts as "not seen".
    }
    if (stored) known.set(key, -1);
    else missing.add(key);
    return stored ? -1 : undefined;
  };

  return {
    seenBefore(key, viewId) {
      const view = storedIn(key);
      return view !== undefined && view !== viewId;
    },
    add(key, viewId) {
      if (storedIn(key) !== undefined) return;
      known.set(key, viewId);
      missing.delete(key);
      try {
        getStorage()?.setItem(key, "1");
      } catch {
        // Quota or blocked storage: the in-memory copy still applies.
      }
    },
  };
}

/** Never remembers anything; admin preview ignores frequency. */
export const noopSeenStore: SeenStore = {
  seenBefore: () => false,
  add: () => {},
};
