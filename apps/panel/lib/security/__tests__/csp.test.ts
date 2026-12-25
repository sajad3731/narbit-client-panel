import { afterEach, describe, expect, it, vi } from "vitest";
import { buildCsp, frameAncestorsPolicy } from "../csp";

function directive(policy: string, name: string): string | undefined {
  return policy
    .split(";")
    .map((d) => d.trim())
    .find((d) => d.startsWith(`${name} `));
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("frame-ancestors", () => {
  it("is self only without NARBIT_ADMIN_PANEL_ORIGIN", () => {
    vi.stubEnv("NARBIT_ADMIN_PANEL_ORIGIN", "");
    expect(frameAncestorsPolicy()).toBe("frame-ancestors 'self'");
    expect(directive(buildCsp("n"), "frame-ancestors")).toBe(
      "frame-ancestors 'self'"
    );
  });

  it("adds exactly the admin origin (path stripped)", () => {
    vi.stubEnv(
      "NARBIT_ADMIN_PANEL_ORIGIN",
      "https://example.com"
    );
    expect(frameAncestorsPolicy()).toBe(
      "frame-ancestors 'self' https://example.com"
    );
    expect(directive(buildCsp("n"), "frame-ancestors")).toBe(
      "frame-ancestors 'self' https://example.com"
    );
  });

  it("ignores a malformed origin", () => {
    vi.stubEnv("NARBIT_ADMIN_PANEL_ORIGIN", "javascript:alert(1)");
    expect(frameAncestorsPolicy()).toBe("frame-ancestors 'self'");
  });
});

describe("img-src", () => {
  it("lists the announcement image origin exactly, no wildcard", () => {
    vi.stubEnv(
      "ANNOUNCEMENT_IMAGE_ORIGIN",
      "https://assets.example.com"
    );
    const imgSrc = directive(buildCsp("n"), "img-src")!;
    expect(imgSrc.split(" ")).toContain(
      "https://assets.example.com"
    );
    expect(imgSrc).not.toContain("*.");
  });
});
