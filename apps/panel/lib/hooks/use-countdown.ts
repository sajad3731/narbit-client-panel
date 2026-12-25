"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Formats seconds as "M:SS" when >= 60s, otherwise plain seconds (e.g. "45").
 */
export function formatCountdown(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  if (s < 60) return String(s);
  const minutes = Math.floor(s / 60);
  const seconds = s % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

/** Re-sync cadence. Sub-second so a late tick never shows a stale second. */
const SYNC_MS = 250;

function secondsUntil(endsAt: number): number {
  if (endsAt <= 0) return 0;
  return Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
}

/**
 * Countdown in seconds, derived from a wall-clock deadline.
 *
 * Decrementing once per interval tick loses time whenever the tab is in the
 * background — browsers throttle timers there and iOS Safari suspends them
 * outright — so a user who leaves to read the SMS comes back to a stalled
 * timer. Storing the deadline and re-reading the clock (on every tick and the
 * moment the page is visible again) keeps it correct.
 *
 * `start`/`startUntil` only set state, so they are safe to call during render
 * (the "adjust state while rendering" pattern), and each call produces a new
 * deadline — restarting with the same value still re-arms.
 *
 * OTP flows should count down to the server's `expires_in`: resolve it with
 * `resolveOtpExpiryTimestamp` and pass the result to `startUntil`.
 *
 * Usage:
 *   const { remaining, startUntil } = useCountdown();
 *   startUntil(resolveOtpExpiryTimestamp(res.data.expires_in));
 *
 * @param initialEndsAt Deadline (ms since epoch) to count down to from mount,
 *   e.g. an expiry restored from sessionStorage. 0 = idle.
 */
export function useCountdown(initialEndsAt: number | (() => number) = 0) {
  const [endsAt, setEndsAt] = useState(initialEndsAt);
  const [remaining, setRemaining] = useState(() => secondsUntil(endsAt));

  const startUntil = useCallback((deadline: number) => {
    const next = Number.isFinite(deadline) ? deadline : 0;
    setEndsAt(next);
    setRemaining(secondsUntil(next));
  }, []);

  const start = useCallback(
    (seconds: number) =>
      startUntil(Date.now() + Math.max(0, Math.floor(seconds)) * 1000),
    [startUntil]
  );

  const reset = useCallback(() => {
    setEndsAt(0);
    setRemaining(0);
  }, []);

  useEffect(() => {
    if (endsAt <= 0) return;

    let intervalId: ReturnType<typeof setInterval> | null = null;
    const stop = () => {
      if (intervalId === null) return;
      clearInterval(intervalId);
      intervalId = null;
    };
    const sync = () => {
      const next = secondsUntil(endsAt);
      setRemaining(next);
      if (next <= 0) stop();
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") sync();
    };

    intervalId = setInterval(sync, SYNC_MS);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", sync);
    window.addEventListener("pageshow", sync);

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, [endsAt]);

  return {
    remaining,
    formatted: formatCountdown(remaining),
    start,
    startUntil,
    reset,
  };
}
