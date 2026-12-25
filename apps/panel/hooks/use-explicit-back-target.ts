"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

/**
 * Browser Back always navigates to a fixed href (no history.back).
 * Use for deposit flows so gateway returns / deep links land on /wallet.
 */
export function useExplicitBackTarget(targetHref: string, enabled = true) {
  const router = useRouter();
  const pathname = usePathname();
  const allowExitRef = useRef(false);
  const enabledRef = useRef(enabled);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  const goToTarget = useCallback(() => {
    allowExitRef.current = true;
    router.replace(targetHref);
  }, [router, targetHref]);

  useEffect(() => {
    if (!enabled) return;

    allowExitRef.current = false;
    window.history.pushState(
      { __explicitBack: true },
      "",
      window.location.href
    );

    const onPopState = () => {
      if (allowExitRef.current || !enabledRef.current) return;
      // Re-arm, then hard-replace so Back never walks history.
      window.history.pushState(
        { __explicitBack: true },
        "",
        window.location.href
      );
      goToTarget();
    };

    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
    };
  }, [enabled, pathname, goToTarget]);

  return { goToTarget };
}
