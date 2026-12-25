"use client";

import { useEffect, useRef } from "react";
import { useHeaderVariant } from "../contexts/header-variant-context";

/**
 * Attach this to the hero section of any page that needs a different header color.
 * When the hero is visible → applies `heroVariant`.
 * When it scrolls out → reverts to "default".
 *
 * Usage:
 *   const heroRef = useHeroHeaderVariant("light");
 *   <section ref={heroRef}>...</section>
 */
export function useHeroHeaderVariant(heroVariant: string = "whtie") {
  const { setVariant } = useHeaderVariant();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Set immediately on mount
    setVariant(heroVariant);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVariant(heroVariant);
        } else {
          setVariant("default");
        }
      },
      {
        // Hero counts as "visible" until it's fully scrolled past
        threshold: 0,
        rootMargin: "-80px 0px 0px 0px", // offset by header height
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      // Reset when navigating away from the page
      setVariant("default");
    };
  }, [heroVariant, setVariant]);

  return ref;
}
