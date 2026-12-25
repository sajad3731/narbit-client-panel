"use client";

import React, { useCallback, useRef } from "react";
import { cn } from "@narbit/uikit";
import { Nfc, Snowflake } from "lucide-react";
import type {
  CardNetwork,
  CardProduct,
  CardTheme,
  RevealedCardDetails,
  VirtualCard,
} from "@narbit/data/card";
import { formatPan } from "../_lib/format";
import "./card-visual.css";

const MAX_TILT_DEG = 10;

function NarbitMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M18.7501 0.299005L18.2793 0.619521L17.8214 0.929282L12.4451 4.57542H12.4433L5.69684 0L0.456114 3.55364L0 3.8634V20.1387L5.24989 23.701L5.72065 23.3805L6.1786 23.0707L11.5549 19.4246H11.5567L18.3032 24L20.1331 22.7588L23.5439 20.4464L24 20.1366V3.86125L18.7501 0.299005ZM18.3032 22.7588L5.26271 13.9177V22.4663L0.915891 19.5171V5.1089L22.6262 19.8268L18.3032 22.7588ZM5.69684 1.24119L18.7373 10.0823V1.53375L23.0841 4.48293V18.8911L1.37384 4.17316L5.69684 1.24119Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Network mark: italic VISA wordmark, or two overlapping circles for Mastercard. */
export function NetworkMark({
  network,
  className,
}: {
  network: CardNetwork;
  className?: string;
}) {
  if (network === "MASTERCARD") {
    return (
      <span className={cn("vcard-mc", className)} aria-label="Mastercard">
        <span />
        <span />
      </span>
    );
  }
  return (
    <span className={cn("vcard-visa text-white", className)} aria-label="Visa">
      VISA
    </span>
  );
}

/** Tier label tint on the face; mostly white, gold for business. */
const TIER_TINT: Record<CardTheme, string> = {
  classic: "text-orange-300",
  platinum: "text-slate-100",
  business: "text-amber-300",
  corporate: "text-sky-300",
  "mc-standard": "text-amber-200",
  "mc-world": "text-fuchsia-200",
};

/** Face data the visual needs; a card, or a product placeholder before issuing. */
export interface CardFaceData {
  network: CardNetwork;
  theme: CardTheme;
  /** e.g. `Visa Business` → shows `BUSINESS` as the tier label. */
  productName: string;
  maskedPan: string;
  holderName: string;
  expMonth: string;
  expYear: string;
}

export function faceFromCard(card: VirtualCard): CardFaceData {
  return card;
}

export function faceFromProduct(
  product: Pick<CardProduct, "network" | "theme" | "name" | "binPreview">,
  holderName = "YOUR NAME"
): CardFaceData {
  return {
    network: product.network,
    theme: product.theme,
    productName: product.name,
    maskedPan: `${product.binPreview}•• •••• ••••`,
    holderName,
    expMonth: "••",
    expYear: "••",
  };
}

const DEFAULT_FACE: CardFaceData = {
  network: "VISA",
  theme: "classic",
  productName: "Visa Classic",
  maskedPan: "4916 53•• •••• ••••",
  holderName: "YOUR NAME",
  expMonth: "••",
  expYear: "••",
};

function tierLabel(productName: string): string {
  return productName.replace(/^(Visa|Mastercard)\s*/i, "").toUpperCase();
}

export interface CardVisualProps {
  face?: CardFaceData | null;
  /** Full details after an OTP reveal; shows the PAN and the CVV on the back. */
  revealed?: RevealedCardDetails | null;
  frozen?: boolean;
  /** Show the back (CVV) face. */
  flipped?: boolean;
  /** Pointer tilt + sheen. Off for small/list renders. */
  interactive?: boolean;
  /** Entrance animation used right after issuing. */
  animateIn?: boolean;
  float?: boolean;
  className?: string;
}

export function CardVisual({
  face,
  revealed,
  frozen = false,
  flipped = false,
  interactive = true,
  animateIn = false,
  float = false,
  className,
}: CardVisualProps) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const data = face ?? DEFAULT_FACE;
  const pan = revealed ? formatPan(revealed.pan) : data.maskedPan;
  const exp = `${data.expMonth}/${data.expYear}`;

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const el = sceneRef.current;
      if (!el || e.pointerType === "touch") return;
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      el.dataset.tilting = "true";
      el.style.setProperty("--ry", `${(px - 0.5) * 2 * MAX_TILT_DEG}deg`);
      el.style.setProperty("--rx", `${(0.5 - py) * 2 * MAX_TILT_DEG}deg`);
      el.style.setProperty("--mx", `${px * 100}%`);
      el.style.setProperty("--my", `${py * 100}%`);
    },
    []
  );

  const handlePointerLeave = useCallback(() => {
    const el = sceneRef.current;
    if (!el) return;
    el.dataset.tilting = "false";
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--mx", "50%");
    el.style.setProperty("--my", "50%");
  }, []);

  return (
    <div
      ref={sceneRef}
      className={cn(
        "vcard-scene w-full select-none",
        animateIn && "vcard-issue-in",
        float && "vcard-float",
        className
      )}
      onPointerMove={interactive ? handlePointerMove : undefined}
      onPointerLeave={interactive ? handlePointerLeave : undefined}
      role="img"
      aria-label={`کارت ${data.productName} ناربیت، ${frozen ? "مسدود موقت، " : ""}شماره ${data.maskedPan.slice(-4)}`}
    >
      <div className="vcard" data-flipped={flipped ? "true" : "false"}>
        {/* Front */}
        <div
          className="vcard-face flex flex-col justify-between p-[6cqw]"
          data-theme={data.theme}
        >
          <div
            className="relative z-[1] flex items-start justify-between"
            dir="ltr"
          >
            <div className="flex items-center gap-[2cqw]">
              <NarbitMark className="size-[7cqw] text-orange-400" />
              <span className="vcard-text-sm font-bold tracking-wide">
                narbit
              </span>
            </div>
            <span
              className={cn(
                "vcard-text-xs rounded-full border border-white/15 px-[2.4cqw] py-[0.6cqw] font-bold tracking-wider",
                TIER_TINT[data.theme]
              )}
            >
              {tierLabel(data.productName)}
            </span>
          </div>

          <div
            className="relative z-[1] flex items-center gap-[3cqw]"
            dir="ltr"
          >
            <div className="vcard-chip" />
            <Nfc className="size-[6cqw] text-white/60" strokeWidth={1.5} />
          </div>

          <div className="relative z-[1] flex flex-col gap-[3cqw]" dir="ltr">
            <p
              className="vcard-pan font-mono font-semibold"
              data-testid="vcard-pan"
            >
              {pan}
            </p>
            <div className="flex items-end justify-between">
              <div className="flex gap-[6cqw]">
                <div className="flex flex-col gap-[0.6cqw]">
                  <span className="vcard-text-xs text-white/45 uppercase">
                    Card holder
                  </span>
                  <span className="vcard-text-sm max-w-[42cqw] truncate font-semibold tracking-wider uppercase">
                    {data.holderName}
                  </span>
                </div>
                <div className="flex flex-col gap-[0.6cqw]">
                  <span className="vcard-text-xs text-white/45 uppercase">
                    Expires
                  </span>
                  <span className="vcard-text-sm font-mono font-semibold">
                    {exp}
                  </span>
                </div>
              </div>
              <NetworkMark network={data.network} />
            </div>
          </div>

          {frozen && (
            <div className="vcard-frost">
              <div className="flex flex-col items-center gap-[1.5cqw] text-white">
                <Snowflake className="size-[10cqw]" strokeWidth={1.25} />
                <span className="vcard-text-sm font-bold">مسدود موقت</span>
              </div>
            </div>
          )}
        </div>

        {/* Back */}
        <div
          className="vcard-face vcard-back flex flex-col pt-[8cqw]"
          data-theme={data.theme}
          dir="ltr"
        >
          <div className="relative z-[1] h-[14cqw] w-full bg-black/85" />
          <div className="relative z-[1] mt-[6cqw] flex items-center gap-[3cqw] px-[6cqw]">
            <div className="h-[10cqw] flex-1 rounded-[1cqw] bg-[repeating-linear-gradient(90deg,#e7e2d8_0_6px,#d6d0c4_6px_12px)]" />
            <div className="vcard-text-sm flex h-[10cqw] min-w-[18cqw] items-center justify-center rounded-[1cqw] bg-white px-[2cqw] font-mono font-bold text-neutral-900">
              {revealed?.cvv ?? "•••"}
            </div>
          </div>
          <div className="relative z-[1] mt-auto flex items-end justify-between px-[6cqw] pb-[6cqw]">
            <span className="vcard-text-xs max-w-[60cqw] text-white/45">
              CVV2 · Keep this code private. Narbit never asks for it.
            </span>
            <NetworkMark network={data.network} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Thumbnail for lists/summaries: themed surface, last 4 and the network. */
export function CardMini({
  network = "VISA",
  theme = "classic",
  last4,
  frozen = false,
  className,
  style,
}: {
  network?: CardNetwork;
  theme?: CardTheme;
  last4?: string;
  frozen?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={cn("vcard-scene w-16 shrink-0", className)}
      style={style}
      aria-hidden
    >
      <div className="vcard">
        <div
          className="vcard-face flex flex-col justify-between !rounded-md p-1.5"
          data-theme={theme}
          dir="ltr"
        >
          <NarbitMark className="relative z-[1] size-2.5 text-orange-400" />
          <div className="relative z-[1] flex items-end justify-between text-[8px] leading-none">
            <span className="font-mono">{last4 ? `•${last4}` : ""}</span>
            {network === "MASTERCARD" ? (
              <span className="flex">
                <span className="size-2 rounded-full bg-[#eb001b]" />
                <span className="-ms-1 size-2 rounded-full bg-[#f79e1b] opacity-90" />
              </span>
            ) : (
              <span className="font-black italic">VISA</span>
            )}
          </div>
          {frozen && <div className="vcard-frost" />}
        </div>
      </div>
    </div>
  );
}

export function CardVisualSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("vcard-scene w-full", className)} aria-hidden>
      <div className="vcard">
        <div className="vcard-face">
          <div className="vcard-shimmer absolute inset-0" />
        </div>
      </div>
    </div>
  );
}
