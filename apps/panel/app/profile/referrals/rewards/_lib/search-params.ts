/**
 * Rewards list state, encoded in the query string.
 *
 * Pure module — no React, no router. Parsing never throws: an unknown or
 * missing value falls back to the default, so a hand-edited or stale URL still
 * renders. Defaults are omitted when serializing to keep links short.
 */

export interface RewardsState {
  page: number;
}

export interface RewardsPatch {
  page?: number;
}

export const DEFAULT_REWARDS_STATE: RewardsState = { page: 1 };

export const REWARDS_PATHNAME = "/profile/referrals/rewards";

export function parseRewardsParams(params: URLSearchParams): RewardsState {
  const page = Number(params.get("page"));
  return { page: Number.isInteger(page) && page > 0 ? page : 1 };
}

export function serializeRewardsParams(state: RewardsState): URLSearchParams {
  const params = new URLSearchParams();
  if (state.page > 1) params.set("page", String(state.page));
  return params;
}

export function rewardsHrefFromState(state: RewardsState): string {
  const search = serializeRewardsParams(state).toString();
  return search.length > 0 ? `${REWARDS_PATHNAME}?${search}` : REWARDS_PATHNAME;
}

export function applyRewardsPatch(
  state: RewardsState,
  patch: RewardsPatch
): RewardsState {
  return { ...state, ...patch };
}
