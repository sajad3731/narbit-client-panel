"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * Cache Components keeps navigated-away routes in React `<Activity hidden>`
 * (up to 3). Effects clean up, but `useState` is kept — so a wizard step
 * survives "go to wallet → open deposit again".
 *
 * Run `reset` in the hide cleanup. A full refresh is a new document and
 * never calls this; URL-backed restore still applies on that first mount.
 */
export function useResetOnActivityHide(reset: () => void): void {
  const resetRef = useRef(reset);

  useLayoutEffect(() => {
    resetRef.current = reset;
  });

  useLayoutEffect(() => {
    return () => {
      resetRef.current();
    };
  }, []);
}
