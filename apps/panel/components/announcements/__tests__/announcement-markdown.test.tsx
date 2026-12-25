import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { AnnouncementMarkdown } from "../announcement-markdown";

function renderMarkdown(source: string) {
  return render(<AnnouncementMarkdown source={source} />).container;
}

describe("AnnouncementMarkdown", () => {
  it("renders the allowed subset", () => {
    const container = renderMarkdown(
      "**bold** *em* ~~del~~\n\n- one\n- two\n\n1. first"
    );
    expect(container.querySelector("strong")?.textContent).toBe("bold");
    expect(container.querySelector("em")?.textContent).toBe("em");
    expect(container.querySelector("del")?.textContent).toBe("del");
    expect(container.querySelectorAll("ul li")).toHaveLength(2);
    expect(container.querySelectorAll("ol li")).toHaveLength(1);
  });

  it("drops raw HTML, including <script>", () => {
    const container = renderMarkdown(
      '<script>alert("x")</script>\n\nhello <img src=x onerror="alert(1)"> <b>raw</b>'
    );
    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("b")).toBeNull();
    expect(container.innerHTML).not.toContain("onerror");
    expect(container.innerHTML).not.toContain("<script");
    expect(container.textContent).toContain("hello");
  });

  it("strips javascript:, data: and http: links to plain text", () => {
    const container = renderMarkdown(
      "[js](javascript:alert(1)) [data](data:text/html,x) [plain](http://example.com) www.example.com"
    );
    expect(container.querySelectorAll("a")).toHaveLength(0);
    expect(container.innerHTML).not.toContain("javascript:");
    expect(container.innerHTML).not.toContain("http://");
    expect(container.textContent).toContain("js");
    expect(container.textContent).toContain("plain");
  });

  it("keeps https links as external, relative links as in-app", () => {
    const container = renderMarkdown(
      "[out](https://narbit-landing-demo.sajad-mahdian.workers.dev/blog) [in](/deposit)"
    );
    const [external, internal] = Array.from(container.querySelectorAll("a"));
    expect(external.getAttribute("href")).toBe("https://narbit-landing-demo.sajad-mahdian.workers.dev/blog");
    expect(external.getAttribute("target")).toBe("_blank");
    expect(external.getAttribute("rel")).toBe("noopener noreferrer");
    expect(internal.getAttribute("href")).toBe("/deposit");
    expect(internal.getAttribute("target")).toBeNull();
  });

  it("unwraps disallowed blocks (headings, images, code) to text", () => {
    const container = renderMarkdown(
      "# Heading\n\n![alt](https://x.test/a.png)\n\n`code`"
    );
    expect(container.querySelector("h1")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("code")).toBeNull();
    expect(container.textContent).toContain("Heading");
  });
});
