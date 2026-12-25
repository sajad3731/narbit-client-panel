"use client";

import { cn } from "@narbit/uikit";
import ReactMarkdown, { type Components } from "react-markdown";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";

/**
 * Notification-safe subset of Markdown tags.
 * No raw HTML (`rehype-raw` is intentionally omitted).
 * `rehype-sanitize` strips anything outside this allowlist.
 */
const notificationSanitizeSchema = {
  ...defaultSchema,
  tagNames: ["p", "strong", "em", "b", "i", "br", "a"],
  attributes: {
    a: ["href", "title", "rel", "target"],
  },
  protocols: {
    href: ["http", "https", "mailto"],
  },
};

const markdownComponents: Components = {
  p: ({ children }) => (
    <span className="block leading-relaxed [unicode-bidi:isolate]">
      {children}
    </span>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-inherit">{children}</strong>
  ),
  em: ({ children }) => <em className="text-inherit italic">{children}</em>,
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-inherit underline underline-offset-2"
      onClick={(e) => e.stopPropagation()}
    >
      {children}
    </a>
  ),
};

export interface NotificationContentProps {
  /** Markdown string from the notification API (may be null). */
  content: string | null | undefined;
  className?: string;
  /**
   * Truncate to N lines (e.g. list previews).
   * Omit in detail views for full content.
   */
  lineClamp?: 1 | 2 | 3 | 4;
}

/**
 * Safely renders notification Markdown (bold / italic / links) with
 * XSS protection and bidirectional (RTL/LTR) isolation for mixed Persian,
 * English, and numeric text.
 */
export function NotificationContent({
  content,
  className,
  lineClamp,
}: NotificationContentProps) {
  if (!content) return null;

  return (
    <div
      dir="auto"
      className={cn(
        "notification-content text-inherit [unicode-bidi:isolate]",
        "[&>*+*]:mt-1",
        lineClamp === 1 && "line-clamp-1",
        lineClamp === 2 && "line-clamp-2",
        lineClamp === 3 && "line-clamp-3",
        lineClamp === 4 && "line-clamp-4",
        className
      )}
    >
      <ReactMarkdown
        rehypePlugins={[[rehypeSanitize, notificationSanitizeSchema]]}
        components={markdownComponents}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export default NotificationContent;
