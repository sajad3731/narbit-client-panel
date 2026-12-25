"use client";

import { useEffect, useRef } from "react";

/**
 * Keeps a ref pointing at the latest committed value.
 *
 * Action callbacks read the draft through this so they can stay referentially
 * stable across draft changes — components that only dispatch then never
 * re-render when the draft moves.
 *
 * The ref is synced in an effect, so read it only from event handlers and
 * async work (which always run after commit), never during render.
 */
export function useLatestRef<T>(value: T) {
  const ref = useRef(value);

  useEffect(() => {
    ref.current = value;
  }, [value]);

  return ref;
}
