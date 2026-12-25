import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { AnnouncementMarkdown } from "@/components/announcements/announcement-markdown";
import { redeemMarkdown } from "../format";

function renderRedeem(instructions: string | null | undefined) {
  const { container } = render(
    <AnnouncementMarkdown source={redeemMarkdown(instructions)} />
  );
  return container;
}

describe("redeemMarkdown", () => {
  it("returns an empty string without instructions", () => {
    expect(redeemMarkdown(null)).toBe("");
    expect(redeemMarkdown(undefined)).toBe("");
    expect(redeemMarkdown("  \n \r\n ")).toBe("");
  });

  it("keeps one step per line for plain lines", () => {
    const container = renderRedeem("first\nsecond\r\nthird");
    expect(container.querySelectorAll("br")).toHaveLength(2);
    expect(container.textContent).toContain("first");
    expect(container.textContent).toContain("third");
  });

  it("keeps the admin's step numbers as text, not a renumbered list", () => {
    const container = renderRedeem("1. open the app\n2. enter the code");
    expect(container.querySelector("ol")).toBeNull();
    expect(container.textContent).toContain("1. open the app");
    expect(container.textContent).toContain("2. enter the code");
    expect(container.querySelectorAll("br")).toHaveLength(1);
  });

  it("keeps `1)` numbering and Persian digits as text", () => {
    const container = renderRedeem("1) one\n2) two\n۳. three");
    expect(container.querySelector("ol")).toBeNull();
    expect(container.textContent).toContain("1) one");
    expect(container.textContent).toContain("۳. three");
  });

  it("keeps blank-line separated paragraphs and inline formatting", () => {
    const container = renderRedeem(
      "**bold** step\n\nsee [help](https://example.com/help)"
    );
    expect(container.querySelectorAll("p")).toHaveLength(2);
    expect(container.querySelector("strong")?.textContent).toBe("bold");
    expect(container.querySelector("a")?.getAttribute("href")).toBe(
      "https://example.com/help"
    );
  });

  it("drops raw HTML from the instructions", () => {
    const container = renderRedeem('step <img src=x onerror="alert(1)">');
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("script")).toBeNull();
  });
});
