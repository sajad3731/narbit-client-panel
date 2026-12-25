"use client";

import { useQuery } from "@tanstack/react-query";
import { useIsClient } from "@/lib/pwa/use-is-client";
import { isPasskeySupported, isPlatformPasskeyAvailable } from "./webauthn";

const PLATFORM_QUERY_KEY = ["passkey-platform-authenticator"] as const;

export interface PasskeySupport {
  /** WebAuthn in a secure context, outside the app WebView. */
  isSupported: boolean;
  /** A built-in authenticator exists (Face ID, Touch ID, Windows Hello, …). */
  isPlatformAvailable: boolean;
  /** Still asking the browser. */
  isLoading: boolean;
}

/**
 * Whether passkey surfaces may render. False on the server and on the first
 * client render, so markup matches hydration; settles after mount.
 */
export function usePasskeySupport(): PasskeySupport {
  const isClient = useIsClient();
  const isSupported = isClient && isPasskeySupported();

  const platform = useQuery({
    queryKey: PLATFORM_QUERY_KEY,
    queryFn: isPlatformPasskeyAvailable,
    enabled: isSupported,
    staleTime: Infinity,
  });

  return {
    isSupported,
    isPlatformAvailable: isSupported && platform.data === true,
    isLoading: !isClient || (isSupported && platform.isLoading),
  };
}
