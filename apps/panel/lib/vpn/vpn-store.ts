"use client";

/**
 * VPN Store
 * How the user has answered the VPN warning for this tab. The detection itself
 * is server state (`useVpnStatus`), so it does not live here.
 * - `dismissed`: they confirmed it ("got it"). Persisted to sessionStorage, so
 *   it survives a reload and resets in a new tab.
 * - `closed`: they closed it without confirming (overlay, swipe, Escape). In
 *   memory only, so the warning stays away while they move around the panel
 *   but comes back on the next load.
 *
 * `skipHydration` keeps the first client render equal to the server render
 * (no warning); `useVpnStatus` rehydrates after mount.
 */
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface VpnState {
  dismissed: boolean;
  closed: boolean;
  /** Confirm the warning: hidden for the rest of this tab's session. */
  dismiss: () => void;
  /** Close the warning for this page load only. */
  close: () => void;
}

export const useVpnStore = create<VpnState>()(
  persist(
    (set) => ({
      dismissed: false,
      closed: false,
      dismiss: () => set({ dismissed: true }),
      close: () => set({ closed: true }),
    }),
    {
      name: "narbit-vpn-dismissed",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({ dismissed: state.dismissed }),
      skipHydration: true,
    }
  )
);
