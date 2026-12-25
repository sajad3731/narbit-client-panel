import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { makeAnnouncement } from "@/lib/announcements/__tests__/fixtures";
import { ALERT_CLOSE_MS, AnnouncementAlert } from "../announcement-alert";

afterEach(() => {
  vi.useRealTimers();
});

function renderAlert(overrides: Parameters<typeof makeAnnouncement>[0] = {}) {
  const onAction = vi.fn();
  const onDismiss = vi.fn();
  const item = makeAnnouncement({
    title: "عنوان",
    description_markdown: "توضیحات",
    ...overrides,
  });
  const view = render(
    <AnnouncementAlert item={item} onAction={onAction} onDismiss={onDismiss} />
  );
  const root = view.container.querySelector<HTMLElement>(
    "[data-announcement-uuid]"
  )!;
  return { item, onAction, onDismiss, root };
}

describe("AnnouncementAlert", () => {
  it.each([
    ["INFO", "status", "bg-[rgba(59,130,246,0.16)]"],
    ["WARNING", "alert", "bg-[rgba(234,179,8,0.16)]"],
    ["ERROR", "alert", "bg-[rgba(239,68,68,0.16)]"],
    ["SUCCESS", "status", "bg-[rgba(9,9,11,0.10)]"],
    ["PROMO", "status", "bg-[rgba(9,9,11,0.10)]"],
    ["FROM_A_NEWER_BACKEND", "status", "bg-[rgba(59,130,246,0.16)]"],
  ])("renders %s with the Alert-RTL look", (variant_type, role, surface) => {
    const { root } = renderAlert({ variant_type });
    expect(root.getAttribute("role")).toBe(role);
    expect(root.className).toContain(surface);
    expect(root.getAttribute("dir")).toBe("rtl");
  });

  it("leaves the description out when it is blank", () => {
    const { root } = renderAlert({ description_markdown: "  \n" });
    expect(
      root.querySelector('[data-slot="alert-rtl-description"]')
    ).toBeNull();
    expect(screen.getByText("عنوان")).toBeTruthy();
  });

  it("runs the action's command from the side button", () => {
    const { item, onAction } = renderAlert({
      actions: [
        {
          action_order: 1,
          label: "مشاهده",
          style_type: "PRIMARY",
          command_type: "DISMISS",
        },
      ],
    });
    fireEvent.click(screen.getByRole("button", { name: "مشاهده" }));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onAction.mock.calls[0]?.[0]).toBe(item);
  });

  it("dismisses once the close transition has played", () => {
    vi.useFakeTimers();
    const { item, onDismiss, root } = renderAlert({ is_dismissible: true });

    fireEvent.click(screen.getByRole("button", { name: "بستن" }));
    expect(root.hasAttribute("data-closing")).toBe(true);
    expect(onDismiss).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(ALERT_CLOSE_MS);
    });
    expect(onDismiss).toHaveBeenCalledWith(item);
  });

  it("has no close button when not dismissible", () => {
    renderAlert({ is_dismissible: false });
    expect(screen.queryByRole("button", { name: "بستن" })).toBeNull();
  });
});
