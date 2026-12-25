"use client";

import { useContext, useEffect, useRef } from "react";

import { BackStackContext, type BackGuard } from "./back-stack-provider";

export function useBackStack() {
  const ctx = useContext(BackStackContext);
  if (!ctx) {
    throw new Error("useBackStack must be used within BackStackProvider");
  }
  return ctx;
}

/**
 * The in-app back button goes to `href` while mounted (replace, not history.back).
 * With several targets mounted, the latest registration wins.
 */
export function useBackTarget(href: string, enabled = true) {
  const { setTarget } = useBackStack();
  useEffect(() => {
    if (!enabled) return;
    return setTarget(href);
  }, [setTarget, href, enabled]);
}

/** Runs before Back; return false to stop it. */
export function useBeforeBack(guard: BackGuard, enabled = true) {
  const { registerGuard } = useBackStack();
  const guardRef = useRef(guard);
  useEffect(() => {
    guardRef.current = guard;
  });
  useEffect(() => {
    if (!enabled) return;
    return registerGuard(() => guardRef.current());
  }, [registerGuard, enabled]);
}
