"use client";

import ReactMarkdown, { type Components } from "react-markdown";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";

/**
 * Landing CMS / about content allowlist.
 * No raw HTML (`rehype-raw` omitted) — only Markdown AST nodes.
 * `rehype-sanitize` strips anything outside this schema.
 */
const aboutSanitizeSchema = {
  ...defaultSchema,
  tagNames: [
    "p",
    "h2",
    "h3",
    "h4",
    "ul",
    "ol",
    "li",
    "strong",
    "em",
    "b",
    "i",
    "br",
    "a",
  ],
  attributes: {
    a: ["href", "title", "rel", "target"],
  },
  protocols: {
    href: ["http", "https", "mailto"],
  },
};

const markdownComponents: Components = {
  a: ({ href, children }) => (
    // Links here come from CMS markdown, so there is no per-link vocabulary to
    // name; one shared data-attr buckets them all and the href is captured as a
    // property. No `id` — a page can render many of these.
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-attr="landing-markdown-content-link-open-external-link"
      data-ph-capture-attribute-href={href}
    >
      {children}
    </a>
  ),
};

/** Inline-friendly components for table cells (avoid block `<p>` inside `<td>`). */
const cellMarkdownComponents: Components = {
  ...markdownComponents,
  p: ({ children }) => <span className="block">{children}</span>,
};

type TableBlock = {
  type: "table";
  headers: string[];
  rows: string[][];
};

type MdBlock = {
  type: "md";
  content: string;
};

type ContentBlock = TableBlock | MdBlock;

const TABLE_ROW_RE = /^\s*\|(.+)\|\s*$/;
const TABLE_SEP_RE = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|?\s*$/;

function splitCells(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").map((cell) => cell.trim());
}

function isTableRow(line: string): boolean {
  return TABLE_ROW_RE.test(line) && line.includes("|");
}

/**
 * Split Markdown into prose + GFM pipe-table blocks.
 * Avoids remark-gfm so we can render tables without extra network deps.
 */
function splitMarkdownBlocks(source: string): ContentBlock[] {
  const lines = source.split("\n");
  const blocks: ContentBlock[] = [];
  let mdBuf: string[] = [];

  const flushMd = () => {
    const content = mdBuf.join("\n");
    if (content.trim()) blocks.push({ type: "md", content });
    mdBuf = [];
  };

  let i = 0;
  while (i < lines.length) {
    const header = lines[i];
    const sep = lines[i + 1];

    if (header && sep && isTableRow(header) && TABLE_SEP_RE.test(sep)) {
      flushMd();
      const headers = splitCells(header);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && isTableRow(lines[i])) {
        rows.push(splitCells(lines[i]));
        i += 1;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    mdBuf.push(lines[i]);
    i += 1;
  }

  flushMd();
  return blocks;
}

function MarkdownSegment({
  content,
  inline = false,
}: {
  content: string;
  inline?: boolean;
}) {
  if (!content) return null;

  return (
    <ReactMarkdown
      rehypePlugins={[[rehypeSanitize, aboutSanitizeSchema]]}
      components={inline ? cellMarkdownComponents : markdownComponents}
    >
      {content}
    </ReactMarkdown>
  );
}

function MarkdownTable({ headers, rows }: Omit<TableBlock, "type">) {
  return (
    <div className="my-4 w-full overflow-x-auto">
      <table className="w-full border-collapse text-start text-xs md:text-sm">
        <thead>
          <tr>
            {headers.map((header, index) => (
              <th
                key={`h-${index}`}
                className="border border-border bg-muted/40 px-3 py-2 font-bold text-foreground"
              >
                <MarkdownSegment content={header} inline />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={`r-${rowIndex}`}>
              {headers.map((_, colIndex) => (
                <td
                  key={`c-${rowIndex}-${colIndex}`}
                  className="border border-border px-3 py-2 align-top text-muted-foreground"
                >
                  <MarkdownSegment content={row[colIndex] ?? ""} inline />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface SafeMarkdownProps {
  /** Markdown from CMS / static content (not trusted HTML). */
  content: string;
  className?: string;
  dir?: "rtl" | "ltr" | "auto";
}

/**
 * Renders Markdown safely: no script/event handlers, no raw HTML passthrough.
 * GFM pipe tables are parsed locally and rendered as React `<table>`.
 */
export function SafeMarkdown({
  content,
  className,
  dir = "rtl",
}: SafeMarkdownProps) {
  if (!content) return null;

  const blocks = splitMarkdownBlocks(content);

  return (
    <div dir={dir} className={className}>
      {blocks.map((block, index) =>
        block.type === "table" ? (
          <MarkdownTable
            key={`table-${index}`}
            headers={block.headers}
            rows={block.rows}
          />
        ) : (
          <MarkdownSegment key={`md-${index}`} content={block.content} />
        )
      )}
    </div>
  );
}
