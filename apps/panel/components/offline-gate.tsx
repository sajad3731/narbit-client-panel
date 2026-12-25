"use client";

/**
 * Blocks a money action while there is no usable connection.
 *
 * Needed because the QueryClient runs with `networkMode: 'online'`: offline, a
 * mutation does not fail, it PAUSES. Left ungated, tapping "confirm withdraw"
 * with no connection spins the button forever with no error and no explanation,
 * and the request fires later — possibly long after the user gave up and
 * retried. Refusing up front is both clearer and safer.
 *
 * Use on irreversible/value-moving actions (withdraw, trade, deposit confirm),
 * not on ordinary navigation or read-only screens, which degrade fine.
 */

import React from "react";
import faOffline from "@narbit/i18n/locales/fa/panel/offline.json";
import { useOnlineStatus } from "@/lib/pwa/use-online-status";

export interface OfflineGate {
  /** Spread onto the action's `disabled` alongside its own conditions. */
  isOffline: boolean;
  /** Renders the explanation, or null when online. Place under the button. */
  notice: React.ReactNode;
}

export function useOfflineGate(): OfflineGate {
  const { isOffline } = useOnlineStatus();

  return {
    isOffline,
    notice: isOffline ? (
      <p
        role="status"
        aria-live="polite"
        className="mt-2 text-center text-xs font-medium text-destructive"
      >
        {faOffline.actionUnavailableOffline}
      </p>
    ) : null,
  };
}
