import { describe, expect, it } from "vitest";
import { announcementKey, createSeenStore } from "../frequency";
import {
  rankModals,
  resolveAlertPosition,
  resolveModal,
  selectAlerts,
  type SelectionContext,
} from "../selection";
import { makeAnnouncement } from "./fixtures";

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

function ctx(
  overrides: Partial<SelectionContext> & {
    viewId?: number;
    store?: ReturnType<typeof createSeenStore>;
  } = {}
): SelectionContext {
  const { viewId = 1, store, ...rest } = overrides;
  return {
    pathname: "/wallet",
    now: new Date("2026-11-02T10:00:00Z"),
    isSeenBeforeView: (key) => store?.seenBefore(key, viewId) ?? false,
    dismissed: new Set(),
    ...rest,
  };
}

describe("announcementKey", () => {
  it("is announcement:{uuid}:{content_version}", () => {
    const item = makeAnnouncement({
      announcement_uuid: "abc",
      content_version: 7,
    });
    expect(announcementKey(item)).toBe("announcement:abc:7");
  });
});

describe("frequency: ONCE", () => {
  it("stays up for the view it first showed in, then never again", () => {
    const storage = memoryStorage();
    const store = createSeenStore(() => storage);
    const item = makeAnnouncement({ display_frequency_type: "ONCE" });
    const key = announcementKey(item);

    expect(selectAlerts([item], ctx({ store, viewId: 1 }))).toHaveLength(1);
    store.add(key, 1); // shown → stored
    expect(storage.data.get(key)).toBe("1");
    // Same view (re-render / refetch): still visible.
    expect(selectAlerts([item], ctx({ store, viewId: 1 }))).toHaveLength(1);
    // Next navigation: gone.
    expect(selectAlerts([item], ctx({ store, viewId: 2 }))).toHaveLength(0);
  });

  it("survives a reload through localStorage", () => {
    const storage = memoryStorage();
    const item = makeAnnouncement({ display_frequency_type: "ONCE" });
    createSeenStore(() => storage).add(announcementKey(item), 1);

    const afterReload = createSeenStore(() => storage);
    expect(
      selectAlerts([item], ctx({ store: afterReload, viewId: 1 }))
    ).toHaveLength(0);
  });

  it("shows again when content_version changes", () => {
    const storage = memoryStorage();
    const store = createSeenStore(() => storage);
    const v1 = makeAnnouncement({
      display_frequency_type: "ONCE",
      content_version: 1,
    });
    store.add(announcementKey(v1), 1);
    const v2 = { ...v1, content_version: 2 };
    expect(selectAlerts([v1], ctx({ store, viewId: 2 }))).toHaveLength(0);
    expect(selectAlerts([v2], ctx({ store, viewId: 2 }))).toHaveLength(1);
  });

  it("keeps working in memory when storage throws", () => {
    const store = createSeenStore(() => ({
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    }));
    const item = makeAnnouncement({ display_frequency_type: "ONCE" });
    expect(() => store.add(announcementKey(item), 1)).not.toThrow();
    expect(selectAlerts([item], ctx({ store, viewId: 2 }))).toHaveLength(0);
  });
});

describe("frequency: EVERY_TIME", () => {
  it("shows on every view; a dismissal lasts only for its view", () => {
    const store = createSeenStore(() => memoryStorage());
    const item = makeAnnouncement({ display_frequency_type: "EVERY_TIME" });
    const key = announcementKey(item);

    expect(selectAlerts([item], ctx({ store, viewId: 1 }))).toHaveLength(1);
    expect(
      selectAlerts([item], ctx({ store, viewId: 1, dismissed: new Set([key]) }))
    ).toHaveLength(0);
    // New view → new (empty) dismissed set.
    expect(selectAlerts([item], ctx({ store, viewId: 2 }))).toHaveLength(1);
  });
});

describe("selectAlerts", () => {
  it("filters by route and time, sorts by priority desc", () => {
    const low = makeAnnouncement({ priority: 1 });
    const high = makeAnnouncement({ priority: 10 });
    const otherPage = makeAnnouncement({
      route_scope_type: "SPECIFIC",
      routes: [{ path_pattern: "/markets" }],
    });
    const expired = makeAnnouncement({ expires_at: "2026-11-01T00:00:00Z" });
    const modal = makeAnnouncement({ announcement_type: "MODAL" });

    const result = selectAlerts([low, otherPage, high, expired, modal], ctx());
    expect(result.map((a) => a.item)).toEqual([high, low]);
  });

  it("preview ignores route, time and frequency", () => {
    const item = makeAnnouncement({
      display_frequency_type: "ONCE",
      route_scope_type: "SPECIFIC",
      routes: [{ path_pattern: "/elsewhere" }],
      expires_at: "2020-01-01T00:00:00Z",
    });
    const result = selectAlerts(
      [item],
      ctx({ preview: true, isSeenBeforeView: () => true })
    );
    expect(result).toHaveLength(1);
  });
});

describe("resolveAlertPosition", () => {
  it("route anchor wins, then default, then page-top", () => {
    const item = {
      default_anchor_key: "kyc-status",
      default_placement_type: "AFTER" as const,
    };
    expect(
      resolveAlertPosition(item, {
        path_pattern: "/",
        anchor_key: "wallet-balance-card",
        placement_type: "PREPEND",
      })
    ).toEqual({ anchorKey: "wallet-balance-card", placement: "PREPEND" });
    expect(resolveAlertPosition(item, { path_pattern: "/" })).toEqual({
      anchorKey: "kyc-status",
      placement: "AFTER",
    });
    expect(
      resolveAlertPosition(
        { default_anchor_key: null, default_placement_type: null },
        null
      )
    ).toEqual({ anchorKey: "page-top", placement: "APPEND" });
  });
});

describe("one modal at a time", () => {
  const a = makeAnnouncement({ announcement_type: "MODAL", priority: 1 });
  const b = makeAnnouncement({ announcement_type: "MODAL", priority: 5 });
  const c = makeAnnouncement({ announcement_type: "MODAL", priority: 5 });

  it("ranks by priority desc, ties in backend (newest-first) order", () => {
    expect(rankModals([a, b, c], ctx())).toEqual([b, c, a]);
  });

  it("shows only the top modal and locks it for the view", () => {
    const first = resolveModal({ modalKey: null, modalClosed: false }, [
      b,
      c,
      a,
    ]);
    expect(first.modal).toBe(b);
    expect(first.lockKey).toBe(announcementKey(b));

    // A higher-priority modal arriving mid-view does not replace it.
    const urgent = makeAnnouncement({
      announcement_type: "MODAL",
      priority: 99,
    });
    const later = resolveModal(
      { modalKey: first.lockKey, modalClosed: false },
      [urgent, b, c, a]
    );
    expect(later.modal).toBe(b);
  });

  it("queues the rest for later page views", () => {
    const store = createSeenStore(() => memoryStorage());
    const once = [a, b, c].map((m) => ({
      ...m,
      display_frequency_type: "ONCE" as const,
    }));

    // View 1: b shows, closes; nothing else opens in this view.
    const ranked1 = rankModals(once, ctx({ store, viewId: 1 }));
    const view1 = resolveModal({ modalKey: null, modalClosed: false }, ranked1);
    expect(view1.modal?.announcement_uuid).toBe(b.announcement_uuid);
    store.add(view1.lockKey!, 1);
    expect(
      resolveModal({ modalKey: view1.lockKey, modalClosed: true }, ranked1)
        .modal
    ).toBeNull();

    // View 2: next in line.
    const ranked2 = rankModals(once, ctx({ store, viewId: 2 }));
    const view2 = resolveModal({ modalKey: null, modalClosed: false }, ranked2);
    expect(view2.modal?.announcement_uuid).toBe(c.announcement_uuid);
  });
});
