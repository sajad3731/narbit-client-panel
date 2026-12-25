/**
 * Serialize JSON-LD for embedding in a `<script type="application/ld+json">`.
 * Escapes `<` so a string value cannot break out of the script tag (XSS).
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
