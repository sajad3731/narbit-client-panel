import { describe, expect, it } from "vitest";
import { resolveActions, resolveCommand } from "../commands";
import { computeDrop, type AnchorBox } from "../placement";

describe("resolveCommand", () => {
  it("accepts valid params", () => {
    expect(
      resolveCommand({
        command_type: "NAVIGATE",
        command_params: { path: "/deposit" },
      })
    ).toEqual({
      type: "NAVIGATE",
      path: "/deposit",
    });
    expect(
      resolveCommand({
        command_type: "OPEN_EXTERNAL_LINK",
        command_params: { url: "https://narbit-landing-demo.sajad-mahdian.workers.dev/blog" },
      })
    ).toEqual({
      type: "OPEN_EXTERNAL_LINK",
      url: "https://narbit-landing-demo.sajad-mahdian.workers.dev/blog",
    });
    expect(
      resolveCommand({ command_type: "OPEN_SUPPORT", command_params: {} })
    ).toEqual({ type: "OPEN_SUPPORT" });
    expect(
      resolveCommand({ command_type: "DISMISS", command_params: null })
    ).toEqual({ type: "DISMISS" });
  });

  it("drops unknown commands and unsafe params", () => {
    expect(
      resolveCommand({ command_type: "SHARE", command_params: {} })
    ).toBeNull();
    expect(
      resolveCommand({
        command_type: "NAVIGATE",
        command_params: { path: "//evil.com" },
      })
    ).toBeNull();
    expect(
      resolveCommand({
        command_type: "NAVIGATE",
        command_params: { path: "https://evil.com" },
      })
    ).toBeNull();
    expect(
      resolveCommand({
        command_type: "OPEN_EXTERNAL_LINK",
        command_params: { url: "http://x.com" },
      })
    ).toBeNull();
    expect(
      resolveCommand({
        command_type: "OPEN_EXTERNAL_LINK",
        command_params: { url: "javascript:alert(1)" },
      })
    ).toBeNull();
  });

  it("resolveActions hides unknown buttons, keeps order, caps the count", () => {
    const actions = [
      {
        action_order: 2,
        label: "b",
        style_type: "SECONDARY",
        command_type: "DISMISS",
      },
      {
        action_order: 1,
        label: "a",
        style_type: "PRIMARY",
        command_type: "FUTURE_THING",
      },
      {
        action_order: 3,
        label: "c",
        style_type: "TEXT",
        command_type: "OPEN_SUPPORT",
      },
    ];
    expect(resolveActions(actions, 2).map((r) => r.action.label)).toEqual([
      "b",
      "c",
    ]);
    expect(resolveActions(actions, 1).map((r) => r.action.label)).toEqual([
      "b",
    ]);
  });
});

describe("computeDrop (admin preview)", () => {
  const boxes: AnchorBox[] = [
    { key: "page-top", rect: { top: 0, bottom: 40, left: 0, right: 400 } },
    {
      key: "wallet-balance-card",
      rect: { top: 100, bottom: 200, left: 0, right: 400 },
    },
    {
      key: "deposit-form",
      rect: { top: 300, bottom: 600, left: 0, right: 400 },
    },
  ];

  it("before/after by pointer side of a block anchor's centre", () => {
    expect(computeDrop(boxes, 50, 120)).toMatchObject({
      anchorKey: "wallet-balance-card",
      placement: "BEFORE",
    });
    expect(computeDrop(boxes, 50, 180)).toMatchObject({
      anchorKey: "wallet-balance-card",
      placement: "AFTER",
    });
  });

  it("prepend/append inside a container anchor, before/after on its edges", () => {
    expect(computeDrop(boxes, 50, 350)).toMatchObject({
      anchorKey: "deposit-form",
      placement: "PREPEND",
    });
    expect(computeDrop(boxes, 50, 550)).toMatchObject({
      anchorKey: "deposit-form",
      placement: "APPEND",
    });
    expect(computeDrop(boxes, 50, 305)).toMatchObject({
      anchorKey: "deposit-form",
      placement: "BEFORE",
    });
    expect(computeDrop(boxes, 50, 595)).toMatchObject({
      anchorKey: "deposit-form",
      placement: "AFTER",
    });
  });

  it("outside every anchor picks the nearest", () => {
    expect(computeDrop(boxes, 50, 230)).toMatchObject({
      anchorKey: "wallet-balance-card",
      placement: "AFTER",
    });
    expect(computeDrop(boxes, 50, 280)).toMatchObject({
      anchorKey: "deposit-form",
      placement: "BEFORE",
    });
  });

  it("picks the innermost anchor when nested", () => {
    const nested: AnchorBox[] = [
      {
        key: "profile-content",
        rect: { top: 0, bottom: 1000, left: 0, right: 400 },
      },
      {
        key: "kyc-status",
        rect: { top: 400, bottom: 500, left: 0, right: 400 },
      },
    ];
    expect(computeDrop(nested, 50, 420)).toMatchObject({
      anchorKey: "kyc-status",
      placement: "BEFORE",
    });
  });

  it("returns null without anchors", () => {
    expect(computeDrop([], 0, 0)).toBeNull();
  });
});
