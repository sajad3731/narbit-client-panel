/**
 * Detects webpack/Next.js chunk load failures (stale deploy, CDN 5xx, offline).
 * These cannot be recovered with `reset()` — a full page reload is required.
 */
export function isChunkLoadError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;

  if (error.name === "ChunkLoadError") return true;

  return (
    /Loading chunk [\w/-]+ failed/i.test(error.message) ||
    /Failed to fetch dynamically imported module/i.test(error.message) ||
    /error loading dynamically imported module/i.test(error.message)
  );
}
