"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  getNETWORKGetVpnStatusQueryKey,
  useNETWORKGetVpnStatus,
} from "@narbit/data";
import { CACHE_TIER, SUPPRESS_QUERY_ERROR_TOAST } from "@/lib/api/query-client";
import { detectVpnExit } from "./detect-vpn";
import { useVpnStore } from "./vpn-store";

const VPN_EXIT_QUERY_KEY = ["vpn", "cloudflare-exit"] as const;

/**
 * Whether to show the VPN warning. Two signals, either is enough:
 * - `GET /network/vpn-status`: the backend's verdict on the IP it sees.
 *   Public, display-only, fails open (all flags false when the IP is
 *   unknown). `is_hosting` is left out on purpose: datacenter ranges also
 *   cover ordinary corporate and mobile egress.
 * - `detectVpnExit`: the browser's exit country. Catches split tunnels, where
 *   our API is reached from the real Iranian IP and the backend sees nothing.
 *
 * Both fail to `false`, so a broken lookup can never produce a warning, and
 * nothing may be gated on this result. Re-checked on reconnect, since a new
 * connection can mean a different exit.
 */
export function useVpnStatus() {
  const dismissed = useVpnStore((s) => s.dismissed);
  const closed = useVpnStore((s) => s.closed);
  const dismiss = useVpnStore((s) => s.dismiss);
  const close = useVpnStore((s) => s.close);

  const { data: backend } = useNETWORKGetVpnStatus({
    query: {
      queryKey: getNETWORKGetVpnStatusQueryKey(),
      ...CACHE_TIER.PROFILE,
      ...SUPPRESS_QUERY_ERROR_TOAST.query,
      refetchOnReconnect: true,
    },
  });

  const { data: exitAbroad } = useQuery({
    queryKey: VPN_EXIT_QUERY_KEY,
    queryFn: detectVpnExit,
    ...CACHE_TIER.PROFILE,
    refetchOnReconnect: true,
    // `detectVpnExit` never throws; a miss is an answer, not a hiccup.
    retry: false,
  });

  useEffect(() => {
    if (!useVpnStore.persist.hasHydrated()) {
      void useVpnStore.persist.rehydrate();
    }
  }, []);

  const verdict = backend?.data;
  const isVpn =
    verdict?.is_vpn === true ||
    verdict?.is_proxy === true ||
    exitAbroad === true;

  return { showAlert: isVpn && !dismissed && !closed, dismiss, close };
}
