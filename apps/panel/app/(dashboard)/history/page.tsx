import { Suspense } from "react";
import { HistoryPageSkeleton } from "./_components/HistoryPageSkeleton";
import { HistoryView } from "./_components/HistoryView";
import { ALERT_ANCHOR } from "@/lib/announcements/anchor-keys";

/**
 * Transaction history. All list state (tab, category, filters, sort, page)
 * lives in the query string — see `_lib/search-params.ts`. Old per-category
 * routes (`/history/deposit/fiat`, …) redirect here from next.config.js.
 */
export default function HistoryPage() {
  return (
    <div data-alert-anchor={ALERT_ANCHOR.HISTORY_LIST}>
      <Suspense fallback={<HistoryPageSkeleton />}>
        <HistoryView />
      </Suspense>
    </div>
  );
}
