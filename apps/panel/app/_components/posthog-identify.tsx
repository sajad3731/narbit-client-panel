"use client";

import { useEffect, useRef } from "react";
import posthog from "posthog-js";
import { useAuthStore } from "@/lib/auth";
import { useProfileUser } from "@/components/profile";

/**
 * Identifies the PostHog person with the auth user UUID after login / session
 * restore. Resets only on the identified → logged-out transition so anonymous
 * page loads do not rotate the distinct id.
 */

function maskPhoneNumber(phone: string): string {
  // 09XXXXXXXXX (11 digits) -> 09******XXX
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 5) return digits;

  const prefix = digits.slice(0, 2);
  const suffix = digits.slice(-3);
  const maskedLength = digits.length - prefix.length - suffix.length;

  return `${prefix}${"*".repeat(maskedLength)}${suffix}`;
}

export function PostHogIdentify() {
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const userId = useAuthStore((s) => s.user?.id);
  const { phoneNumber } = useProfileUser();
  const identifiedIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!isInitialized) return;

    if (isAuthenticated && userId) {
      const maskedPhone = phoneNumber
        ? maskPhoneNumber(phoneNumber)
        : undefined;
      posthog.identify(
        userId,
        maskedPhone ? { phone: maskedPhone } : undefined
      );

      if (maskedPhone) {
        // super property -> included on every event's own properties, not just the person profile
        posthog.register({ phone: maskedPhone });
      }

      identifiedIdRef.current = userId;
      return;
    }

    if (identifiedIdRef.current) {
      posthog.reset();
      identifiedIdRef.current = null;
    }
  }, [isInitialized, isAuthenticated, userId, phoneNumber]);

  return null;
}
