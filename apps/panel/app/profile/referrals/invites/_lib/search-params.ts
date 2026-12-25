/**
 * Invites list state, encoded in the query string.
 *
 * Pure module — no React, no router. Parsing never throws: an unknown or
 * missing value falls back to the default, so a hand-edited or stale URL still
 * renders. Defaults are omitted when serializing to keep links short.
 */

export type InviteTab = "verified" | "pending";

export interface InvitesState {
  type: InviteTab;
  page: number;
}

export interface InvitesPatch {
  type?: InviteTab;
  page?: number;
}

const INVITE_TABS: readonly InviteTab[] = ["verified", "pending"];

export const DEFAULT_INVITES_STATE: InvitesState = {
  type: "verified",
  page: 1,
};

export const INVITES_PATHNAME = "/profile/referrals/invites";

function parsePage(raw: string | null): number {
  const page = Number(raw);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

export function parseInvitesParams(params: URLSearchParams): InvitesState {
  const type = params.get("type");
  return {
    type: INVITE_TABS.includes(type as InviteTab)
      ? (type as InviteTab)
      : DEFAULT_INVITES_STATE.type,
    page: parsePage(params.get("page")),
  };
}

export function serializeInvitesParams(state: InvitesState): URLSearchParams {
  const params = new URLSearchParams();
  // `type` is always written: the tabs read it back and an absent value would
  // make the active tab depend on a default the URL doesn't show.
  params.set("type", state.type);
  if (state.page > 1) params.set("page", String(state.page));
  return params;
}

export function invitesHrefFromState(state: InvitesState): string {
  return `${INVITES_PATHNAME}?${serializeInvitesParams(state).toString()}`;
}

/** Any change other than a pure page change resets to page 1. */
export function applyInvitesPatch(
  state: InvitesState,
  patch: InvitesPatch
): InvitesState {
  const onlyPage = Object.keys(patch).every((key) => key === "page");
  return {
    ...state,
    ...patch,
    page: onlyPage ? (patch.page ?? state.page) : 1,
  };
}
