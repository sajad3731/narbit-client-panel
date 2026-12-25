"use client";

import React, { useCallback, useRef, useState } from "react";
import { Button, cn } from "@narbit/uikit";
import { ArrowDown } from "lucide-react";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import {
  GIFT_CARD_TERMS,
  GIFT_CARD_TERMS_CLOSING,
  GIFT_CARD_TERMS_TITLE,
} from "../_lib/terms";

/** How close to the bottom still counts as having reached the end. */
const END_THRESHOLD_PX = 24;

interface TermsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The user pressed the accept button. */
  onAccept: () => void;
}

/** The full gift card terms, with a button to accept them. */
export function TermsSheet({ open, onOpenChange, onAccept }: TermsSheetProps) {
  return (
    <DrawerOrModal
      open={open}
      onOpenChange={onOpenChange}
      title={GIFT_CARD_TERMS_TITLE}
      drawerContentClassName="flex min-h-0 flex-col overflow-hidden px-0 pb-0"
      dialogContentClassName="max-h-[85vh] max-w-[600px] grid-rows-[auto_minmax(0,1fr)]"
    >
      <TermsBody onAccept={onAccept} />
    </DrawerOrModal>
  );
}

/** Mounted only while the sheet is open, so each opening starts at the top. */
function TermsBody({ onAccept }: { onAccept: () => void }) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const observerRef = useRef<ResizeObserver | null>(null);
  const [atEnd, setAtEnd] = useState(false);

  const measure = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 1;
    if (progressRef.current) {
      progressRef.current.style.transform = `scaleX(${ratio})`;
    }
    setAtEnd(max - el.scrollTop <= END_THRESHOLD_PX);
  }, []);

  // Measure once the scroller is laid out, and again whenever it resizes.
  const attachScroller = useCallback(
    (el: HTMLDivElement | null) => {
      observerRef.current?.disconnect();
      observerRef.current = null;
      scrollerRef.current = el;
      if (!el) return;
      if (typeof ResizeObserver !== "undefined") {
        observerRef.current = new ResizeObserver(measure);
        observerRef.current.observe(el);
      } else {
        measure();
      }
    },
    [measure]
  );

  const scrollToEnd = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <div dir="rtl" className="flex min-h-0 flex-1 flex-col">
      <div className="px-4 sm:px-0">
        <div
          className="h-0.5 w-full overflow-hidden rounded-full bg-muted"
          aria-hidden
        >
          <div
            ref={progressRef}
            className="h-full w-full origin-right scale-x-0 rounded-full bg-primary"
          />
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col">
        <div
          ref={attachScroller}
          onScroll={measure}
          tabIndex={0}
          role="region"
          aria-label={GIFT_CARD_TERMS_TITLE}
          className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-4 py-4 outline-none focus-visible:ring-2 focus-visible:ring-ring sm:ps-0 sm:pe-3"
        >
          {GIFT_CARD_TERMS.map((section) => (
            <section key={section.no} className="flex flex-col gap-2">
              <h3 className="text-sm font-bold text-primary">
                {section.no}. {section.title}
              </h3>
              <ol className="flex flex-col gap-2">
                {section.clauses.map((clause) => (
                  <li
                    key={clause.no}
                    className="flex gap-2 text-[13px] leading-6 text-muted-foreground"
                  >
                    <span className="shrink-0 font-medium text-primary tabular-nums">
                      {clause.no}
                    </span>
                    <div className="flex min-w-0 flex-col gap-1.5">
                      <p>{clause.text}</p>
                      {clause.bullets && (
                        <ul className="flex list-disc flex-col gap-1 ps-4 marker:text-muted-foreground">
                          {clause.bullets.map((bullet) => (
                            <li key={bullet}>{bullet}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ))}
          <p className="rounded-xl bg-primary-foreground p-3 text-[13px] leading-6 font-medium text-primary">
            {GIFT_CARD_TERMS_CLOSING}
          </p>
        </div>

        {/* Fades the last lines out while there is more to read. */}
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-background to-transparent transition-opacity duration-200 motion-reduce:transition-none",
            atEnd && "opacity-0"
          )}
        />
        <button
          type="button"
          onClick={scrollToEnd}
          aria-label="رفتن به انتهای قوانین"
          aria-hidden={atEnd}
          tabIndex={atEnd ? -1 : 0}
          id="gift-card-terms-scroll-end"
          data-attr="gift-card-terms-scroll-end"
          className={cn(
            "absolute bottom-3 left-1/2 flex size-10 -translate-x-1/2 touch-manipulation items-center justify-center rounded-full border border-muted bg-background text-primary shadow-md transition-[opacity,transform] duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-95 motion-reduce:transition-none",
            atEnd && "pointer-events-none translate-y-2 opacity-0"
          )}
        >
          <ArrowDown className="size-5" strokeWidth={1.5} />
        </button>
      </div>

      <div className="border-t border-muted px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-0 sm:pb-0">
        <Button
          className="h-10 w-full sm:h-14"
          onClick={onAccept}
          id="gift-card-terms-accept"
          data-attr="gift-card-terms-accept"
        >
          قوانین را خواندم و می‌پذیرم
        </Button>
      </div>
    </div>
  );
}
