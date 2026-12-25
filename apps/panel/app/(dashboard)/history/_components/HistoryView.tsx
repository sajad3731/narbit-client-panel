"use client";

import { useEffect } from "react";
import { rememberHistoryListHref } from "../_lib/last-list-href";
import { historyHrefFromState } from "../_lib/search-params";
import { DESKTOP_QUERY, useMediaQuery } from "../_lib/use-media-query";
import { useHistoryParams } from "../_lib/use-history-params";
import { HistoryDesktop } from "./HistoryDesktop";
import { HistoryMobile } from "./HistoryMobile";
import { HistoryPageSkeleton } from "./HistoryPageSkeleton";

/**
 * Mounts exactly one of the desktop table / mobile list. The previous layout
 * rendered both (twice over, via layout + page) and hid three with CSS, so
 * every list ran four component trees and their queries.
 */
export function HistoryView() {
  const params = useHistoryParams();
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const href = historyHrefFromState(params.state);

  useEffect(() => {
    rememberHistoryListHref(href);
  }, [href]);

  if (isDesktop === null) return <HistoryPageSkeleton />;
  return isDesktop ? (
    <HistoryDesktop params={params} />
  ) : (
    <HistoryMobile params={params} />
  );
}
