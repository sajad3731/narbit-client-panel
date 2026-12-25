import React from "react";

/**
 * Decorative orange glow + sparkles displayed at the top of the deposit
 * status card, recreating the look of Figma node 4035:5503.
 *
 * - Soft orange radial gradient (the blurred ellipse from the design)
 * - A handful of 4-point "shine" sparkles in mix-blend-overlay so they
 *   read as bright highlights without overpowering the card content.
 */
export function SuccessCardDecoration() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[260px] overflow-hidden"
    >
      {/* Soft orange glow blob */}
      <div className="absolute -top-[438px] left-1/2 h-[496px] w-[496px] -translate-x-1/2 rounded-full bg-orange-600 blur-3xl" />
    </div>
  );
}
