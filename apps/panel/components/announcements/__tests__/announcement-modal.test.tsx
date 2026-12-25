import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { makeAnnouncement } from "@/lib/announcements/__tests__/fixtures";
import { AnnouncementModal } from "../announcement-modal";
import { isGifUrl } from "../announcement-image";

function renderModal(overrides: Parameters<typeof makeAnnouncement>[0] = {}) {
  const item = makeAnnouncement({
    announcement_type: "MODAL",
    title: "عنوان اطلاعیه",
    ...overrides,
  });
  const onDismiss = vi.fn();
  render(
    <AnnouncementModal item={item} onAction={vi.fn()} onDismiss={onDismiss} />
  );
  return { item, onDismiss };
}

const imageBox = () => document.querySelector("[data-announcement-image]");

describe("AnnouncementModal image", () => {
  it("renders image_url above the title with the title as alt", () => {
    renderModal({ image_url: "https://storage.test/banner.png" });
    const img = screen.getByAltText("عنوان اطلاعیه");
    expect(img.getAttribute("src")).toBe("https://storage.test/banner.png");
    const title = screen.getByRole("heading", { name: "عنوان اطلاعیه" });
    // Image box precedes the title in document order.
    expect(
      imageBox()!.compareDocumentPosition(title) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it("uses an empty alt when there is no title", () => {
    renderModal({ title: null, image_url: "https://storage.test/banner.png" });
    expect(imageBox()?.querySelector("img")?.getAttribute("alt")).toBe("");
  });

  it("renders no image box without image_url", () => {
    renderModal({ image_url: null });
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(imageBox()).toBeNull();
    expect(document.querySelector("img")).toBeNull();
  });

  it("hides the whole image area when the image fails to load", () => {
    renderModal({ image_url: "https://storage.test/missing.jpg" });
    const img = imageBox()!.querySelector("img")!;
    fireEvent.error(img);
    expect(imageBox()).toBeNull();
    expect(document.querySelector("img")).toBeNull();
    // The modal itself stays.
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("ignores non-https image URLs", () => {
    renderModal({ image_url: "javascript:alert(1)" });
    expect(imageBox()).toBeNull();
  });
});

describe("AnnouncementModal dismissal", () => {
  it("closes on Escape when dismissible", () => {
    const { onDismiss } = renderModal({ is_dismissible: true });
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("cannot be closed when not dismissible and a button exists", () => {
    const { onDismiss } = renderModal({
      is_dismissible: false,
      actions: [
        {
          action_order: 1,
          label: "واریز",
          style_type: "PRIMARY",
          command_type: "NAVIGATE",
          command_params: { path: "/deposit" },
        },
      ],
    });
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onDismiss).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "واریز" })).toBeTruthy();
  });
});

describe("isGifUrl", () => {
  it("detects GIFs by path extension", () => {
    expect(isGifUrl("https://s.test/a/b/promo.GIF?x=1")).toBe(true);
    expect(isGifUrl("https://s.test/promo.png")).toBe(false);
    expect(isGifUrl("https://s.test/gif/promo.webp")).toBe(false);
  });
});
