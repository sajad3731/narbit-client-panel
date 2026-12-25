import { describe, expect, it, vi } from "vitest";
import { createPreviewChannel } from "../preview-messages";
import { isFramedByAdmin, isPreviewRequested } from "../preview-protocol";

const ADMIN = "https://admin.narbit.test";

function setup() {
  const parent = { postMessage: vi.fn() } as unknown as Window & {
    postMessage: ReturnType<typeof vi.fn>;
  };
  const onDraft = vi.fn();
  const channel = createPreviewChannel({ adminOrigin: ADMIN, parent, onDraft });
  return { parent, onDraft, channel };
}

const init = {
  type: "ANNOUNCEMENT_PREVIEW_INIT",
  announcement: {
    announcement_type: "ALERT",
    variant_type: "WARNING",
    description_markdown: "**پیش‌نمایش**",
  },
};

describe("preview postMessage channel", () => {
  it("accepts INIT from the admin origin and parent, replies READY to that origin", () => {
    const { parent, onDraft, channel } = setup();
    channel.onMessage({ origin: ADMIN, source: parent, data: init });
    expect(onDraft).toHaveBeenCalledTimes(1);
    expect(onDraft.mock.calls[0][0]).toMatchObject({
      announcement_type: "ALERT",
      announcement_uuid: "preview",
      display_frequency_type: "EVERY_TIME",
    });
    expect(parent.postMessage).toHaveBeenCalledWith(
      { type: "ANNOUNCEMENT_PREVIEW_READY" },
      ADMIN
    );
  });

  it.each([
    ["another origin", "https://evil.example"],
    ["a look-alike origin", "https://admin.narbit.test.evil.example"],
    ["the panel itself", "https://panel.narbit.test"],
    ["an opaque origin", "null"],
  ])("ignores messages from %s", (_label, origin) => {
    const { parent, onDraft, channel } = setup();
    channel.onMessage({ origin, source: parent, data: init });
    expect(onDraft).not.toHaveBeenCalled();
    expect(parent.postMessage).not.toHaveBeenCalled();
  });

  it("ignores the right origin from a window other than the parent", () => {
    const { parent, onDraft, channel } = setup();
    const otherWindow = {} as Window;
    channel.onMessage({ origin: ADMIN, source: otherWindow, data: init });
    expect(onDraft).not.toHaveBeenCalled();
    expect(parent.postMessage).not.toHaveBeenCalled();
  });

  it("ignores unrelated message types", () => {
    const { parent, onDraft, channel } = setup();
    channel.onMessage({
      origin: ADMIN,
      source: parent,
      data: { type: "SOMETHING_ELSE" },
    });
    channel.onMessage({
      origin: ADMIN,
      source: parent,
      data: "string payload",
    });
    expect(onDraft).not.toHaveBeenCalled();
    expect(parent.postMessage).not.toHaveBeenCalled();
  });

  it("answers ERROR for a malformed draft", () => {
    const { parent, onDraft, channel } = setup();
    channel.onMessage({
      origin: ADMIN,
      source: parent,
      data: {
        type: "ANNOUNCEMENT_PREVIEW_INIT",
        announcement: { announcement_type: "BANNER" },
      },
    });
    expect(onDraft).not.toHaveBeenCalled();
    expect(parent.postMessage).toHaveBeenCalledWith(
      { type: "ANNOUNCEMENT_PREVIEW_ERROR", reason: "INVALID_ANNOUNCEMENT" },
      ADMIN
    );
  });

  it("posts DROP with the admin origin as targetOrigin", () => {
    const { parent, channel } = setup();
    channel.post({
      type: "ANNOUNCEMENT_PREVIEW_DROP",
      anchor_key: "kyc-status",
      placement: "AFTER",
    });
    expect(parent.postMessage).toHaveBeenCalledWith(
      {
        type: "ANNOUNCEMENT_PREVIEW_DROP",
        anchor_key: "kyc-status",
        placement: "AFTER",
      },
      ADMIN
    );
  });
});

describe("preview activation", () => {
  it("needs ?announcement_preview=1", () => {
    expect(isPreviewRequested("?announcement_preview=1")).toBe(true);
    expect(isPreviewRequested("?announcement_preview=true")).toBe(false);
    expect(isPreviewRequested("")).toBe(false);
  });

  it("needs to be framed by the admin origin", () => {
    const top = { location: {} } as Window;
    (top as { parent: Window }).parent = top;
    expect(isFramedByAdmin(top, ADMIN)).toBe(false);

    const framed = (ancestors: string[] | undefined) =>
      ({
        parent: {} as Window,
        location: { ancestorOrigins: ancestors },
      }) as unknown as Window;
    expect(isFramedByAdmin(framed([ADMIN]), ADMIN)).toBe(true);
    expect(isFramedByAdmin(framed(["https://evil.example"]), ADMIN)).toBe(
      false
    );
    // Firefox (no ancestorOrigins): provisional, INIT origin check still applies.
    expect(isFramedByAdmin(framed(undefined), ADMIN)).toBe(true);
  });
});
