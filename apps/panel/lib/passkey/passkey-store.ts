"use client";

/**
 * "This browser enrolled a passkey for user X" — a UI hint only.
 *
 * It lets `/signin` style the passkey button as primary before anyone types.
 * The server list (`usePasskeys().list`) is the truth on the signed-in side;
 * never read a hint as proof the passkey exists. Written on enroll; cleared on
 * revoke of the matching credential and when login/finish rejects it. Kept on
 * logout on purpose — it is what makes the next sign-in one tap.
 */

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface PasskeyHint {
  /** Server `auth_credential_uuid` of the passkey enrolled in this browser. */
  credentialUuid: string;
  deviceName: string;
  enrolledAt: number;
  /**
   * WebAuthn credential id (base64url) and the RP ID it was created under —
   * what `signalPasskeyRemoved` needs to drop it from the device on revoke.
   * Absent on hints persisted before this field existed.
   */
  webauthnCredentialId?: string;
  rpId?: string;
}

interface PasskeyStore {
  /** Keyed by user_uuid. */
  hints: Record<string, PasskeyHint>;
  setHint: (userUuid: string, hint: PasskeyHint) => void;
  clearHint: (userUuid: string) => void;
  clearAll: () => void;
}

export const usePasskeyStore = create<PasskeyStore>()(
  persist(
    (set) => ({
      hints: {},
      setHint: (userUuid, hint) =>
        set((state) => ({ hints: { ...state.hints, [userUuid]: hint } })),
      clearHint: (userUuid) =>
        set((state) => {
          if (!(userUuid in state.hints)) return state;
          const hints = { ...state.hints };
          delete hints[userUuid];
          return { hints };
        }),
      clearAll: () => set({ hints: {} }),
    }),
    {
      name: "narbit-passkey-hints",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ hints: state.hints }),
    }
  )
);

/** True when any account has a hint in this browser. */
export function useHasPasskeyHint(): boolean {
  return usePasskeyStore((state) => Object.keys(state.hints).length > 0);
}

/**
 * The most recently enrolled hint in this browser, any account. Signed out
 * there is no user to key by, so `/signin` names the newest one.
 */
export function useLatestPasskeyHint(): PasskeyHint | null {
  return usePasskeyStore((state) => {
    let latest: PasskeyHint | null = null;
    for (const hint of Object.values(state.hints)) {
      if (!latest || hint.enrolledAt > latest.enrolledAt) latest = hint;
    }
    return latest;
  });
}
