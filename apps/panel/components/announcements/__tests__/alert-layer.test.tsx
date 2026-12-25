import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render } from "@testing-library/react";
import type { PlacedAlert } from "@/lib/announcements/selection";
import type { AnnouncementPlacementType } from "@/lib/announcements/types";
import { makeAnnouncement } from "@/lib/announcements/__tests__/fixtures";
import {
  ALERT_HOST_ATTRIBUTE,
  ANCHOR_GRACE_MS,
  AlertLayer,
} from "../alert-layer";

function alert(
  id: string,
  anchorKey: string,
  placement: AnnouncementPlacementType
): PlacedAlert {
  return { key: id, item: makeAnnouncement(), anchorKey, placement };
}

const renderAlert = (a: PlacedAlert) => (
  <p key={a.key} data-testid={a.key}>
    {a.key}
  </p>
);

let page: HTMLElement;

beforeEach(() => {
  vi.useFakeTimers({
    toFake: [
      "setTimeout",
      "clearTimeout",
      "requestAnimationFrame",
      "cancelAnimationFrame",
      "performance",
    ],
  });
  page = document.createElement("div");
  page.innerHTML = `
    <div data-alert-anchor="page-top"></div>
    <div id="row">
      <span id="first"></span>
      <section data-alert-anchor="wallet-balance-card"><p id="inner">card</p></section>
      <span id="last"></span>
    </div>`;
  document.body.appendChild(page);
});

afterEach(() => {
  page.remove();
  vi.useRealTimers();
});

async function flush(ms = 32) {
  // Let pending MutationObserver callbacks (microtasks) schedule their frame
  // before the fake clock moves.
  await act(async () => {
    await Promise.resolve();
  });
  await act(async () => {
    vi.advanceTimersByTime(ms);
  });
}

const anchor = () =>
  document.querySelector('[data-alert-anchor="wallet-balance-card"]')!;
const pageTop = () => document.querySelector('[data-alert-anchor="page-top"]')!;

describe("AlertLayer portal insertion", () => {
  it.each<[AnnouncementPlacementType, () => Element | null]>([
    ["BEFORE", () => anchor().previousElementSibling],
    ["AFTER", () => anchor().nextElementSibling],
    ["PREPEND", () => anchor().firstElementChild],
    ["APPEND", () => anchor().lastElementChild],
  ])("%s", async (placement, hostOf) => {
    render(
      <AlertLayer
        alerts={[alert("a1", "wallet-balance-card", placement)]}
        viewId={1}
        renderAlert={renderAlert}
      />
    );
    await flush();
    const host = hostOf();
    expect(host?.hasAttribute(ALERT_HOST_ATTRIBUTE)).toBe(true);
    expect(host?.querySelector('[data-testid="a1"]')).not.toBeNull();
    // The anchor's own content is untouched.
    expect(document.getElementById("inner")?.parentElement).toBe(anchor());
  });

  it("stacks alerts at the same spot in the given (priority) order", async () => {
    render(
      <AlertLayer
        alerts={[
          alert("high", "wallet-balance-card", "BEFORE"),
          alert("low", "wallet-balance-card", "BEFORE"),
        ]}
        viewId={1}
        renderAlert={renderAlert}
      />
    );
    await flush();
    const host = anchor().previousElementSibling!;
    expect(
      Array.from(host.children).map((c) => c.getAttribute("data-testid"))
    ).toEqual(["high", "low"]);
  });

  it("falls back to page-top after the grace period when the anchor is missing", async () => {
    render(
      <AlertLayer
        alerts={[alert("lost", "removed-anchor", "AFTER")]}
        viewId={1}
        renderAlert={renderAlert}
      />
    );
    await flush();
    // Still waiting for the anchor to mount.
    expect(document.querySelector('[data-testid="lost"]')).toBeNull();

    await flush(ANCHOR_GRACE_MS + 50);
    expect(pageTop().querySelector('[data-testid="lost"]')).not.toBeNull();
  });

  it("moves to the real anchor when it mounts during the grace period", async () => {
    anchor().removeAttribute("data-alert-anchor");
    render(
      <AlertLayer
        alerts={[alert("late", "wallet-balance-card", "PREPEND")]}
        viewId={1}
        renderAlert={renderAlert}
      />
    );
    await flush();
    const late = document.createElement("div");
    late.setAttribute("data-alert-anchor", "wallet-balance-card");
    document.getElementById("row")!.appendChild(late);
    await flush();
    expect(late.querySelector('[data-testid="late"]')).not.toBeNull();
    expect(pageTop().children).toHaveLength(0);
  });

  it("removes its hosts when the alerts go away", async () => {
    const { rerender } = render(
      <AlertLayer
        alerts={[alert("a1", "wallet-balance-card", "AFTER")]}
        viewId={1}
        renderAlert={renderAlert}
      />
    );
    await flush();
    expect(document.querySelectorAll(`[${ALERT_HOST_ATTRIBUTE}]`)).toHaveLength(
      1
    );
    rerender(<AlertLayer alerts={[]} viewId={1} renderAlert={renderAlert} />);
    await flush();
    expect(document.querySelectorAll(`[${ALERT_HOST_ATTRIBUTE}]`)).toHaveLength(
      0
    );
  });
});
