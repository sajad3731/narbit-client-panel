"use client";

import { useSyncExternalStore } from "react";
import { HISTORY_PATH, parseHistoryParams } from "./search-params";

/**
 * Remembers the last history list URL (tab + filters + page) for the session,
 * so a detail page's "back" returns to the list the user came from instead of
 * an unfiltered page 1.
 */
const KEY = "history:last-list-href";
const listeners = new Set<() => void>();

function read(): string | null {
  try {
    return window.sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function rememberHistoryListHref(href: string) {
  try {
    window.sessionStorage.setItem(KEY, href);
  } catch {
    // Storage blocked (private mode): back link falls back to the plain list.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function sameList(a: string, b: string) {
  const [pathA, queryA = ""] = a.split("?");
  const [pathB, queryB = ""] = b.split("?");
  if (pathA !== HISTORY_PATH || pathB !== HISTORY_PATH) return false;
  const stateA = parseHistoryParams(new URLSearchParams(queryA));
  const stateB = parseHistoryParams(new URLSearchParams(queryB));
  return stateA.type === stateB.type && stateA.category === stateB.category;
}

/**
 * `fallback` is the plain list href for the detail's own type/category (see
 * `historyHref`). Returns the remembered list URL when it points at that same
 * list, else `fallback`. Non-history fallbacks (e.g. `/wallet` on result
 * pages) pass through untouched.
 */
export function useHistoryBackHref(fallback: string): string {
  const remembered = useSyncExternalStore(subscribe, read, () => null);
  return remembered && sameList(remembered, fallback) ? remembered : fallback;
}
