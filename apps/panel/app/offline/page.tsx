import type { Metadata } from "next";
import { OfflineView } from "@/components/errors";

/**
 * The service worker's navigation fallback.
 *
 * Precached at install (see scripts/build-sw.mjs `PRECACHE`) and served whenever
 * a navigation cannot reach the network. That constrains it hard:
 *
 *  - No auth, no data fetching, no dynamic APIs. It must prerender to a static
 *    shell, because when it is actually needed there is no server to ask.
 *  - The illustration is inlined in `OfflineView` (see `offline-illustration.ts`).
 *    A separate image request would fail in the state this page exists for.
 *
 * Reachable directly at /offline as well, which is what makes it testable.
 */
export const metadata: Metadata = {
  title: "اتصال اینترنت برقرار نیست",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return <OfflineView />;
}
