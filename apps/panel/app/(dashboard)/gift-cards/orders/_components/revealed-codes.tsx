"use client";

import React, { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Check, Copy, ExternalLink, LockKeyhole } from "lucide-react";
import { cn } from "@narbit/uikit";
import type {
  GiftCardCodeMaskedDTO,
  RevealedGiftCardCodeDTO,
} from "@narbit/data/gift-card";
import "./code-ticket.css";

/** Admins type these in; only ever link out over http(s). */
function safeHttpUrl(value: string): string | null {
  try {
    const { protocol, href } = new URL(value);
    return protocol === "https:" || protocol === "http:" ? href : null;
  } catch {
    return null;
  }
}

async function copyValue(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    toast.success("کپی شد.");
    return true;
  } catch {
    toast.error("کپی ناموفق بود.");
    return false;
  }
}

/**
 * The ticket paints its own surface, paper white by day and black by night,
 * so what is printed on it uses these rather than the theme's text tokens.
 */
const INK = "text-neutral-900 dark:text-white";
const INK_MUTED = "text-neutral-500 dark:text-white/55";

/** Width of the ticket's stub; the notches sit on that line. */
const STUB_WIDTH = 68;
const NOTCH_RADIUS = 10;

/** `transparent` inside the circle, opaque outside: a hole when used as a mask. */
const hole = (at: string) =>
  `radial-gradient(circle ${NOTCH_RADIUS}px at ${at}, transparent ${NOTCH_RADIUS - 0.5}px, #000 ${NOTCH_RADIUS}px)`;

/**
 * A bite out of the top and bottom edges, a stub's width in from the right.
 * Real holes: the page shows through, whatever its colour.
 */
const NOTCH_MASK = [
  `${hole(`calc(100% - ${STUB_WIDTH}px) 0`)} top / 100% 51% no-repeat`,
  `${hole(`calc(100% - ${STUB_WIDTH}px) 100%`)} bottom / 100% 51% no-repeat`,
].join(", ");

/**
 * The ticket's palette. Variables rather than `dark:` classes because the
 * filter and the layered background each use several of them at once.
 */
const PALETTE =
  "[--gct-line:rgba(0,0,0,0.1)] [--gct-from:#ffffff] [--gct-to:#f3f3f3] [--gct-glow:rgba(255,92,0,0.16)] [--gct-shadow:rgba(255,92,0,0.14)] [--gct-dot:rgba(0,0,0,0.13)] dark:[--gct-line:rgba(255,255,255,0.13)] dark:[--gct-from:#1d1d1d] dark:[--gct-to:#0a0a0a] dark:[--gct-glow:rgba(255,92,0,0.26)] dark:[--gct-shadow:rgba(255,92,0,0.16)] dark:[--gct-dot:rgba(255,255,255,0.14)]";

/**
 * A mask clips borders too, so the hairline is four 1px drop-shadows tracing
 * whatever shape the masked child leaves; the fifth is the warm glow under it.
 */
const OUTLINE =
  "[filter:drop-shadow(1px_0_0_var(--gct-line))_drop-shadow(-1px_0_0_var(--gct-line))_drop-shadow(0_1px_0_var(--gct-line))_drop-shadow(0_-1px_0_var(--gct-line))_drop-shadow(0_10px_22px_var(--gct-shadow))]";

/** A four-point star. Sized, placed and coloured by the caller. */
function Sparkle({
  className,
  delay,
}: {
  className?: string;
  /** Seconds into the twinkle loop, so the stars never blink in unison. */
  delay?: number;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={cn("gct-sparkle", className)}
      style={{ "--gct-delay": `${delay ?? 0}s` } as React.CSSProperties}
    >
      <path
        fill="currentColor"
        d="M12 0c.7 6.3 5.2 10.9 12 12-6.8 1.1-11.3 5.7-12 12-.7-6.3-5.2-10.9-12-12 6.8-1.1 11.3-5.7 12-12z"
      />
    </svg>
  );
}

/**
 * A code drawn as a boarding pass: black in dark mode, paper white in light.
 * The code's number rides on a stub that tears off along a vertical
 * perforation, with a notch at either end; a warm strip runs down the stub's
 * outer edge and a dot screen fades in from the far side.
 */
function Ticket({
  position,
  locked,
  children,
}: {
  position: number;
  /** The code is still masked. */
  locked?: boolean;
  children: React.ReactNode;
}) {
  return (
    <li className={cn(PALETTE, OUTLINE)}>
      {/* Pinned to rtl: the stub and its notches are placed from the right. */}
      <div
        dir="rtl"
        style={{
          mask: NOTCH_MASK,
          WebkitMask: NOTCH_MASK,
          background:
            "radial-gradient(80% 130% at 100% 0%, var(--gct-glow), transparent 58%), linear-gradient(135deg, var(--gct-from) 0%, var(--gct-to) 100%)",
        }}
        className={cn("relative flex overflow-hidden rounded-2xl", INK)}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(90deg,#000,transparent_60%)] [background:radial-gradient(var(--gct-dot)_1px,transparent_1.5px)_0_0/10px_10px]"
        />
        <div
          aria-hidden
          className="absolute inset-y-0 right-0 w-1 bg-[linear-gradient(180deg,#ffb347,#ff5c00_55%,#ff2e7e)]"
        />
        <div
          style={{ width: STUB_WIDTH }}
          className="relative flex shrink-0 flex-col items-center justify-center gap-0.5 ps-1"
        >
          <Sparkle
            className="absolute top-3 left-3 size-2 text-[#ff5c00] dark:text-white/80"
            delay={1.2}
          />
          <Sparkle
            className="absolute right-4 bottom-3.5 size-1.5 text-[#ffb347]"
            delay={0.4}
          />
          <span className={cn("text-[10px]", INK_MUTED)}>کد</span>
          <span className="bg-[linear-gradient(180deg,#ff8a2a,#f04e00)] bg-clip-text text-2xl leading-7 font-bold text-transparent tabular-nums dark:bg-[linear-gradient(180deg,#ffc27a,#ff5c00)]">
            {position.toLocaleString("fa-IR", { minimumIntegerDigits: 2 })}
          </span>
        </div>
        {/* Tear line, inset so it stops short of the notches. */}
        <div
          aria-hidden
          className="relative my-4 border-s-2 border-dashed border-black/15 dark:border-white/20"
        />
        <div className="relative flex min-w-0 flex-1 flex-col justify-center gap-3 py-5 ps-4 pe-5">
          {locked && (
            <span
              className={cn("flex items-center gap-1 text-[11px]", INK_MUTED)}
            >
              <LockKeyhole aria-hidden className="size-3" />
              مخفی
            </span>
          )}
          {children}
        </div>
      </div>
    </li>
  );
}

const CODE_CLASS =
  "gc-latin text-right text-base font-bold tracking-[0.06em] tabular-nums lg:text-xl lg:tracking-[0.12em]";

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const onCopy = async () => {
    if (!(await copyValue(value))) return;
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      type="button"
      onClick={() => void onCopy()}
      aria-label={label}
      data-attr="gift-card-copy-code"
      className={cn(
        "flex size-11 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-xl transition-[color,background-color,transform] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-95",
        copied
          ? "bg-emerald-500/15 text-emerald-600 dark:bg-emerald-400/20 dark:text-emerald-300"
          : "bg-black/[0.06] text-neutral-900 hover:bg-black/10 dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
      )}
    >
      {copied ? (
        <Check className="size-[18px] motion-safe:animate-in motion-safe:zoom-in-50" />
      ) : (
        <Copy className="size-[18px]" />
      )}
    </button>
  );
}

/** One copyable value: a small caption above, the value, a copy button. */
function CodeLine({
  caption,
  value,
  copyLabel,
  valueClassName,
}: {
  caption?: string;
  value: string;
  copyLabel: string;
  valueClassName?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 flex-col gap-1">
        {caption && <span className={cn("text-xs", INK_MUTED)}>{caption}</span>}
        <span
          dir="ltr"
          className={cn(
            CODE_CLASS,
            INK,
            // Wraps after a hyphen; splits a group only if it cannot fit.
            "[overflow-wrap:anywhere] select-all",
            valueClassName
          )}
        >
          {value}
        </span>
      </div>
      <CopyButton value={value} label={copyLabel} />
    </div>
  );
}

/** Codes as the order stores them for display: all but the last four hidden. */
export function MaskedCodes({ codes }: { codes: GiftCardCodeMaskedDTO[] }) {
  return (
    <ul className="flex w-full flex-col gap-3">
      {codes.map((c, i) => (
        <Ticket key={c.gift_card_code_uuid} position={i + 1} locked>
          <span dir="ltr" className={cn(CODE_CLASS, INK_MUTED)}>
            ••••-••••-<span className={INK}>{c.code_last4}</span>
          </span>
        </Ticket>
      ))}
    </ul>
  );
}

/**
 * Revealed codes with copy buttons. They stay until the user hides them or
 * leaves the page.
 * `ph-no-capture` keeps PostHog autocapture off this subtree.
 */
export function RevealedCodes({ codes }: { codes: RevealedGiftCardCodeDTO[] }) {
  return (
    <div className="ph-no-capture flex w-full flex-col gap-2">
      <ul className="flex flex-col gap-3">
        {codes.map((c, i) => {
          const position = (i + 1).toLocaleString("fa-IR");
          const link = c.redemption_link
            ? safeHttpUrl(c.redemption_link)
            : null;
          return (
            <Ticket key={c.gift_card_code_uuid} position={i + 1}>
              <CodeLine value={c.code} copyLabel={`کپی کد ${position}`} />
              {c.pin && (
                <>
                  <div
                    aria-hidden
                    className="h-px w-full bg-black/10 dark:bg-white/10"
                  />
                  <CodeLine
                    caption="PIN"
                    value={c.pin}
                    copyLabel={`کپی پین ${position}`}
                    valueClassName="text-base"
                  />
                </>
              )}
              {link && (
                <a
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-black/15 text-xs font-medium text-[#ff5c00] transition-colors hover:bg-black/5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none dark:border-white/20 dark:text-[#ff8a4d] dark:hover:bg-white/5"
                >
                  <ExternalLink aria-hidden className="size-3.5" />
                  لینک استفاده از کد
                </a>
              )}
            </Ticket>
          );
        })}
      </ul>
    </div>
  );
}
