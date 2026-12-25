"use client";

import Link from "next/link";
import ReactMarkdown, {
  type Components,
  type UrlTransform,
} from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@narbit/uikit";
import { isHttpsUrl, isRelativeAppPath } from "@/lib/announcements/commands";
import { openExternalLink } from "@/lib/announcements/open-external";
import { isNativeApp } from "@/lib/native/native-app";

/**
 * Announcement Markdown renderer (spec §7). The backend sanitises on save;
 * this is the second, independent layer and must hold on its own:
 *
 * - no `rehype-raw` and `skipHtml`: raw HTML in the source is dropped, never
 *   parsed into elements;
 * - `allowedElements`: paragraphs, line breaks, bold, italic, strike, lists
 *   and links only. Anything else (headings, images, code, tables) is
 *   unwrapped to its text, so content is not lost but markup is;
 * - `urlTransform`: only `https:` and in-app `/…` URLs survive; any other
 *   scheme (`javascript:`, `data:`, `http:`, `mailto:`) loses its href and
 *   renders as plain text;
 * - external links open in a new tab with `noopener noreferrer`, or in the
 *   system browser inside the app WebView.
 *
 * Never `dangerouslySetInnerHTML`.
 */

export const ANNOUNCEMENT_MARKDOWN_ELEMENTS = [
  "p",
  "br",
  "strong",
  "em",
  "del",
  "ul",
  "ol",
  "li",
  "a",
];

export const announcementUrlTransform: UrlTransform = (url) => {
  const value = url.trim();
  if (isRelativeAppPath(value) || isHttpsUrl(value)) return value;
  return null;
};

const linkClassName = "font-medium underline underline-offset-4";

const components: Components = {
  a: ({ href, children }) => {
    if (!href) return <span>{children}</span>;
    if (isRelativeAppPath(href)) {
      return (
        <Link href={href} className={linkClassName}>
          {children}
        </Link>
      );
    }
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClassName}
        onClick={(event) => {
          if (!isNativeApp()) return;
          event.preventDefault();
          openExternalLink(href);
        }}
      >
        {children}
      </a>
    );
  },
  ul: ({ children }) => <ul className="list-disc ps-5">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal ps-5">{children}</ol>,
};

const remarkPlugins = [remarkGfm];

interface AnnouncementMarkdownProps {
  source: string;
  className?: string;
}

export function AnnouncementMarkdown({
  source,
  className,
}: AnnouncementMarkdownProps) {
  return (
    <div
      dir="auto"
      className={cn("space-y-2 [unicode-bidi:isolate]", className)}
    >
      <ReactMarkdown
        remarkPlugins={remarkPlugins}
        allowedElements={ANNOUNCEMENT_MARKDOWN_ELEMENTS}
        unwrapDisallowed
        skipHtml
        urlTransform={announcementUrlTransform}
        components={components}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
