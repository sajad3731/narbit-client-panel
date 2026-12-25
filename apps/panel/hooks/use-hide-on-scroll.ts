"use client";

import { useEffect, useRef, useState } from "react";

/** Scroll distance (px) in one direction before the bar toggles. */
const SCROLL_THRESHOLD = 8;
/** Always show the bar this close to the top of the page. */
const TOP_ZONE = 64;

/**
 * True while the user is scrolling down; resets to visible on route change.
 * Drives the floating mobile app bar and bottom nav (LinkedIn-style).
 */
export function useHideOnScroll(path: string): boolean {
  // Path the bar was hidden on — a route change shows it again without an
  // effect-driven reset.
  const [hiddenOn, setHiddenOn] = useState<string | null>(null);
  const pathRef = useRef(path);
  const lastY = useRef(0);

  useEffect(() => {
    pathRef.current = path;
    lastY.current = Math.max(window.scrollY, 0);
  }, [path]);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        // iOS rubber-banding reports negative / past-the-end offsets.
        const maxY = document.documentElement.scrollHeight - window.innerHeight;
        const y = Math.min(Math.max(window.scrollY, 0), Math.max(maxY, 0));
        const delta = y - lastY.current;
        if (y < TOP_ZONE) {
          setHiddenOn(null);
          lastY.current = y;
        } else if (Math.abs(delta) >= SCROLL_THRESHOLD) {
          setHiddenOn(delta > 0 ? pathRef.current : null);
          lastY.current = y;
        }
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return hiddenOn === path;
}
