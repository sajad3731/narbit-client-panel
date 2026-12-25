"use client";

import { type ReactNode, useState } from "react";

/**
 * Defers mounting an overlay until the first time it opens, then keeps it
 * mounted so its close animation still runs.
 *
 * Modals and drawers on this screen are interaction-only, but rendering them
 * unconditionally runs their hooks (and their `next/dynamic` chunk loads) on
 * every page view. Latching during render (instead of in an effect) mounts the
 * overlay on the same render that opens it.
 */
export function LazyMount({
  when,
  children,
}: {
  when: boolean;
  children: ReactNode;
}) {
  const [hasOpened, setHasOpened] = useState(when);
  if (when && !hasOpened) setHasOpened(true);
  return hasOpened ? <>{children}</> : null;
}
