"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import {
  applyInvitesPatch,
  invitesHrefFromState,
  parseInvitesParams,
  type InvitesPatch,
  type InvitesState,
} from "./search-params";

export function hrefForPatch(state: InvitesState, patch: InvitesPatch): string {
  return invitesHrefFromState(applyInvitesPatch(state, patch));
}

/**
 * Invites list state, read from and written to the query string.
 *
 * Writes use `router.replace`: switching tab or page is a refinement of one
 * screen, not a new screen, so browser Back leaves the invites page instead of
 * stepping through every tab click.
 */
export function useInvitesParams() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const search = searchParams.toString();

  const state = useMemo(
    () => parseInvitesParams(new URLSearchParams(search)),
    [search]
  );

  const setParams = useCallback(
    (patch: InvitesPatch) => {
      router.replace(hrefForPatch(state, patch), { scroll: false });
    },
    [router, state]
  );

  return { state, setParams };
}

export type InvitesParams = ReturnType<typeof useInvitesParams>;
