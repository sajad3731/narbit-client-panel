"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * `null` until the client can answer (server render / hydration), then the
 * live match. Callers render a CSS-only fallback for `null` so there is no
 * flash of the wrong layout and nothing mounts twice.
 */
export function useMediaQuery(query: string): boolean | null {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query]
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => null
  );
}

/** Tailwind `lg`. The history layout switches table ↔ list here. */
export const DESKTOP_QUERY = "(min-width: 1024px)";
