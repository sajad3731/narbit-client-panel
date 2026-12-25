/**
 * Per-tab persistence for the parts of a crypto draft that must survive a
 * refresh but must NOT go in the URL.
 *
 * A destination wallet address and an amount are financial data: a URL ends up
 * in browser history, in the Referer header, in server access logs, and in
 * anything the user pastes into a chat. sessionStorage keeps them on the tab,
 * dies with it, and is cleared explicitly once the withdraw is confirmed.
 */

const VERSION = 1;

interface Envelope<T> {
  v: number;
  /** Selection the payload belongs to; a different coin/network discards it. */
  scope: string;
  data: T;
}

export function sessionDraftScope(
  currency: string | null,
  chain: string | null
): string {
  return `${currency ?? ""}:${chain ?? ""}`;
}

export function readSessionDraft<T>(key: string, scope: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Envelope<T>;
    // A stale shape or a draft for another coin/network is not restorable.
    if (parsed.v !== VERSION || parsed.scope !== scope) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

export function writeSessionDraft<T>(
  key: string,
  scope: string,
  data: T
): void {
  if (typeof window === "undefined") return;
  try {
    const envelope: Envelope<T> = { v: VERSION, scope, data };
    window.sessionStorage.setItem(key, JSON.stringify(envelope));
  } catch {
    // Private mode / quota — persistence is a convenience, never a dependency.
  }
}

export function clearSessionDraft(key: string): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // Ignore.
  }
}
