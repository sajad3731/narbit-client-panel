"use client";

import React from "react";
import Image from "next/image";
import { cn } from "@narbit/uikit";

/** Custom swap (bidirectional arrows) image used instead of Lucide `ArrowLeftRight`. */
export function SwapArrowsIcon({ className }: { className?: string }) {
  return (
    <Image
      src="/icons/swap-arrows.png"
      alt=""
      className={cn("object-contain", className)}
      width={24}
      height={24}
      loading="lazy"
      aria-hidden
    />
  );
}
