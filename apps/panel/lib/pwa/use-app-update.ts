"use client";

import { useCallback, useMemo, useState } from "react";
import {
  getApiRouterTypeCONFIGGetStartupConfigQueryKey,
  useApiRouterTypeCONFIGGetStartupConfig,
} from "@narbit/data/hooks/config";
import { UpdateStatusType } from "@narbit/data/model";
import { useAuthStore } from "@/lib/auth";
import { CACHE_TIER } from "@/lib/api/query-client";
import { APP_VERSION } from "./version";

/** Survives route changes, cleared when the tab closes — one nag per session. */
const DISMISS_KEY = "narbit_optional_update_dismissed";

export type AppUpdateKind = "none" | "optional" | "force";

export interface AppUpdateState {
  kind: AppUpdateKind;
  /** Backend-authored fa copy. Falls back to local strings when absent. */
  message: string | null;
  /** Where to send the user, when the backend supplies somewhere other than "reload". */
  link: string | null;
  /** Hide an OPTIONAL prompt for the rest of this tab's life. Force is not dismissible. */
  dismiss: () => void;
}

/**
 * Server-driven release gate, the second half of the update story.
 *
 * `useServiceWorker` handles build-to-build updates: new bytes at /sw.js, prompt,
 * reload. That covers shipping a frontend. This covers the case it cannot — the
 * backend needing every client off an old build *without* a frontend deploy,
 * e.g. after a breaking API change. `GET /api/v1/configs/startup?version=…`
 * already exists and already computes the verdict server-side, so there is no
 * new endpoint here and no version comparison in the client.
 *
 * Auth-gated on purpose. The endpoint can answer 401, and in @narbit/data ANY
 * 401 fires the global `onUnauthorized` (custom-fetch.ts), which logs the user
 * out and redirects. A background poll must never be able to trigger that, so it
 * only runs once there is a session to speak of.
 */
export function useAppUpdate(): AppUpdateState {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isInitialized = useAuthStore((s) => s.isInitialized);

  const [dismissed, setDismissed] = useState<boolean>(() => {
    if (typeof sessionStorage === "undefined") return false;
    return sessionStorage.getItem(DISMISS_KEY) === APP_VERSION;
  });

  const { data } = useApiRouterTypeCONFIGGetStartupConfig(
    { version: APP_VERSION },
    {
      query: {
        // Explicit: the generated option type requires it even though the
        // implementation defaults it. Same shape as app-header-authorized.tsx.
        queryKey: getApiRouterTypeCONFIGGetStartupConfigQueryKey({
          version: APP_VERSION,
        }),
        enabled: isInitialized && isAuthenticated,
        ...CACHE_TIER.SESSION,
        // A failed version check is not something to interrupt the user about;
        // worst case they stay on the current build a while longer.
        meta: { suppressErrorToast: true },
      },
    }
  );

  const dismiss = useCallback(() => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, APP_VERSION);
    } catch {
      // Private mode / storage disabled — the banner just reappears next load.
    }
  }, []);

  return useMemo<AppUpdateState>(() => {
    const config = data?.data;
    const status = config?.update_status ?? null;

    if (status === UpdateStatusType.FORCE_UPDATE) {
      return {
        kind: "force",
        message: config?.force_update_message ?? null,
        link: config?.update_link ?? null,
        dismiss,
      };
    }

    if (status === UpdateStatusType.OPTIONAL_UPDATE && !dismissed) {
      return {
        kind: "optional",
        message: config?.optional_update_message ?? null,
        link: config?.update_link ?? null,
        dismiss,
      };
    }

    return { kind: "none", message: null, link: null, dismiss };
  }, [data, dismissed, dismiss]);
}
