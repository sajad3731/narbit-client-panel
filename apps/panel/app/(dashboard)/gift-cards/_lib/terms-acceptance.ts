import { useSyncExternalStore } from "react";
import { GIFT_CARD_TERMS_VERSION } from "./terms";

const STORAGE_KEY = "narbit.panel.gift-card-terms-accepted";

const listeners = new Set<() => void>();
// Used when storage is unavailable, so the choice still holds for the visit.
let memoryVersion: string | null = null;

function readVersion(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? memoryVersion;
  } catch {
    return memoryVersion;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setGiftCardTermsAccepted(accepted: boolean): void {
  memoryVersion = accepted ? GIFT_CARD_TERMS_VERSION : null;
  try {
    if (accepted) {
      window.localStorage.setItem(STORAGE_KEY, GIFT_CARD_TERMS_VERSION);
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // preference only
  }
  listeners.forEach((listener) => listener());
}

/**
 * Whether this browser accepted the current version of the gift card terms.
 * A new version asks again.
 */
export function useGiftCardTermsAccepted(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => readVersion() === GIFT_CARD_TERMS_VERSION,
    () => false
  );
}
