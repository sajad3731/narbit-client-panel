"use client";

import React from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { FeatureGate } from "@/components/features";
import { GiftCardVisual } from "@narbit/uikit";
import "./gift-card-widget.css";

/**
 * The teaser deck; ids match the gift card catalogue. `tint` colours the light
 * behind the deck while that brand is in front.
 */
const DECK = [
  { brandId: "playstation", tint: "#0070d1" },
  { brandId: "apple", tint: "#ff8a5c" },
  { brandId: "steam", tint: "#66c0f4" },
  { brandId: "spotify", tint: "#1db954" },
  { brandId: "netflix", tint: "#e50914" },
];

/** Shuffles played unprompted once the tile is on screen, and their pace. */
const AUTO_SHUFFLES = 2;
const AUTO_MS = 1900;
/** Pace of the loop while the tile is hovered or focused. */
const HOVER_MS = 2800;

/**
 * A fanned deck of brand cards (motion in gift-card-widget.css). It deals in
 * on mount and shuffles twice, so the unprompted motion is over within five
 * seconds. Hover or keyboard focus opens the fan, plays the front brand's
 * hover signature and keeps the deck cycling until the pointer leaves.
 * Nothing shuffles off screen, in a background tab or under
 * prefers-reduced-motion.
 */
function GiftCardWidgetInner() {
  const ref = React.useRef<HTMLAnchorElement>(null);
  const autoLeft = React.useRef(AUTO_SHUFFLES);
  const [top, setTop] = React.useState(0);
  const [active, setActive] = React.useState(false);
  const [inView, setInView] = React.useState(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.6 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    if (!active && (!inView || autoLeft.current <= 0)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(
      () => {
        if (document.hidden) return;
        if (!active) {
          if (autoLeft.current <= 0) return window.clearInterval(id);
          autoLeft.current -= 1;
        }
        setTop((t) => (t + 1) % DECK.length);
      },
      active ? HOVER_MS : AUTO_MS
    );
    return () => window.clearInterval(id);
  }, [active, inView]);

  return (
    <Link
      ref={ref}
      href="/gift-cards"
      className="group gcw relative isolate flex touch-manipulation items-center gap-4 overflow-hidden rounded-2xl bg-primary-foreground p-4 transition-transform duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99] motion-reduce:transition-none lg:bg-background lg:px-6"
      id="home-gift-card-promo"
      data-attr="home-gift-card-promo"
      data-active={active ? "true" : undefined}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setActive(true);
      }}
      onPointerLeave={() => setActive(false)}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) setActive(true);
      }}
      onBlur={() => setActive(false)}
    >
      <span
        aria-hidden
        className="gcw-glow"
        style={{ backgroundColor: DECK[top].tint }}
      />
      {/* Poses are physical (front card nearest the text), so the fan is LTR. */}
      <div className="gcw-fan" dir="ltr" aria-hidden>
        {DECK.map(({ brandId }, i) => {
          const slot = (i - top + DECK.length) % DECK.length;
          return (
            <div key={brandId} className="gcw-card" data-slot={slot}>
              <div
                className="gcw-deal"
                // Back card lands first; the deal runs once, on mount.
                style={{ "--deal": `${(2 - i) * 80}ms` } as React.CSSProperties}
              >
                <GiftCardVisual
                  brandId={brandId}
                  size="md"
                  active={active && slot === 0}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="relative flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-sm font-bold text-foreground">گیفت کارت</span>
        <span className="line-clamp-2 text-xs text-pretty text-muted-foreground lg:line-clamp-1">
          پلی‌استیشن، اپل، استیم و برندهای دیگر
        </span>
      </div>
      <span
        aria-hidden
        className="relative flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground group-focus-visible:border-primary group-focus-visible:bg-primary group-focus-visible:text-primary-foreground motion-reduce:transition-none"
      >
        <ChevronLeft className="size-4 transition-transform duration-200 ease-out group-hover:-translate-x-0.5 motion-reduce:transition-none" />
      </span>
    </Link>
  );
}

/** Dashboard entry to the gift card store. Gated on the GIFT_CARD feature. */
export default function GiftCardWidget() {
  return (
    <FeatureGate feature="GIFT_CARD">
      {({ displayType }) =>
        displayType === "VISIBLE" ? <GiftCardWidgetInner /> : null
      }
    </FeatureGate>
  );
}
