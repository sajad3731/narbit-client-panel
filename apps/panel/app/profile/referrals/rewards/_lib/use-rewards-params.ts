"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import {
  applyRewardsPatch,
  parseRewardsParams,
  rewardsHrefFromState,
  type RewardsPatch,
  type RewardsState,
} from "./search-params";

export function hrefForPatch(state: RewardsState, patch: RewardsPatch): string {
  return rewardsHrefFromState(applyRewardsPatch(state, patch));
}

/**
 * Rewards list state, read from and written to the query string.
 *
 * Writes use `router.replace`: paging is a refinement of one screen, not a new
 * screen, so browser Back leaves the rewards page instead of stepping through
 * every page click.
 */
export function useRewardsParams() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const search = searchParams.toString();

  const state = useMemo(
    () => parseRewardsParams(new URLSearchParams(search)),
    [search]
  );

  const setParams = useCallback(
    (patch: RewardsPatch) => {
      router.replace(hrefForPatch(state, patch), { scroll: false });
    },
    [router, state]
  );

  return { state, setParams };
}
