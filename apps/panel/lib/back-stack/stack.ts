import {
  BACK_STACK_LIMIT,
  BACK_STACK_STORAGE_KEY,
  isBackStackExcluded,
} from "./constants";

/** Pathname only: query, hash and trailing slash are dropped. */
export function normalizePath(path: string): string {
  const bare = path.split(/[?#]/)[0] ?? "";
  return bare.replace(/\/+$/, "") || "/";
}

/**
 * Stack entry: normalized pathname plus its query, so Back restores page state
 * kept in the URL (e.g. `/history?category=withdraw`). Hash is dropped.
 */
export function normalizeHref(href: string): string {
  const [beforeHash = ""] = href.split("#");
  const queryIndex = beforeHash.indexOf("?");
  const query = queryIndex === -1 ? "" : beforeHash.slice(queryIndex);
  return normalizePath(beforeHash) + (query === "?" ? "" : query);
}

/**
 * Entries are keyed by pathname: revisiting a page truncates the stack to it,
 * and the entry takes the latest query.
 */
export function pushPath(stack: string[], href: string): string[] {
  const entry = normalizeHref(href);
  const path = normalizePath(entry);
  if (isBackStackExcluded(path)) return stack;
  for (let i = stack.length - 1; i >= 0; i--) {
    if (normalizePath(stack[i] ?? "") === path)
      return [...stack.slice(0, i), entry];
  }
  return [...stack, entry].slice(-BACK_STACK_LIMIT);
}

/** `router.replace` from `from` to `to`: `to` takes the top entry's place. */
export function replacePath(
  stack: string[],
  from: string,
  to: string
): string[] {
  const top = stack[stack.length - 1];
  const base =
    top !== undefined && normalizePath(top) === normalizePath(from)
      ? stack.slice(0, -1)
      : stack;
  return pushPath(base, to);
}

/** Query-only change on the current page: the top entry takes the new query. */
export function updateTop(stack: string[], href: string): string[] {
  const top = stack[stack.length - 1];
  if (top === undefined || normalizePath(top) !== normalizePath(href))
    return stack;
  return [...stack.slice(0, -1), normalizeHref(href)];
}

/** Entry Back leads to: below the top when on it, else the top itself. */
export function previousEntry(
  stack: string[],
  pathname: string
): string | undefined {
  const top = stack[stack.length - 1];
  if (top === undefined) return undefined;
  return normalizePath(top) === normalizePath(pathname)
    ? stack[stack.length - 2]
    : top;
}

export function readStack(): string[] {
  try {
    const raw = window.sessionStorage.getItem(BACK_STACK_STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed
          .filter((p): p is string => typeof p === "string")
          .slice(-BACK_STACK_LIMIT)
      : [];
  } catch {
    return [];
  }
}

export function writeStack(stack: string[]): void {
  try {
    window.sessionStorage.setItem(
      BACK_STACK_STORAGE_KEY,
      JSON.stringify(stack)
    );
  } catch {
    // storage unavailable: stack stays in memory only
  }
}

export function clearStack(): void {
  try {
    window.sessionStorage.removeItem(BACK_STACK_STORAGE_KEY);
  } catch {
    // ignore
  }
}
