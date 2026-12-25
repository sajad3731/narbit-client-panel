"use client";

import { cn } from "@narbit/uikit";
import Image from "next/image";

const stars = [
  { bottom: "8%", left: "4%", size: 2, rotate: 15 },
  { bottom: "12%", left: "10%", size: 4, rotate: -10 },
  { bottom: "20%", left: "5%", size: 4, rotate: 30 },
  { bottom: "19%", left: "12%", size: 6, rotate: 5 },
  { bottom: "33%", left: "20%", size: 1, rotate: -25 },
  { bottom: "-4%", left: "30%", size: 6, rotate: 40 },
  { bottom: "-5%", left: "35%", size: 2, rotate: -15 },
  { bottom: "19%", left: "30%", size: 1, rotate: 20 },
  { bottom: "1%", left: "40%", size: 3, rotate: -30 },
  { bottom: "44%", left: "60%", size: 3, rotate: 10 },
  { bottom: "6%", left: "65%", size: 6, rotate: 20 },
  { bottom: "38%", left: "67%", size: 7, rotate: 30 },
  { bottom: "2%", left: "80%", size: 2, rotate: 10 },
  { bottom: "20%", left: "85%", size: 2, rotate: 50 },
  { bottom: "44%", left: "10%", size: 3, rotate: 10 },
  { bottom: "6%", left: "25%", size: 6, rotate: 20 },
  { bottom: "38%", left: "37%", size: 7, rotate: 30 },
  { bottom: "2%", left: "40%", size: 2, rotate: 10 },
  { bottom: "20%", left: "45%", size: 2, rotate: 50 },
  { bottom: "8%", left: "84%", size: 2, rotate: 15 },
  { bottom: "12%", left: "70%", size: 4, rotate: -10 },
  { bottom: "20%", left: "90%", size: 4, rotate: 30 },
  { bottom: "19%", left: "82%", size: 6, rotate: 5 },
  { bottom: "43%", left: "60%", size: 1, rotate: -25 },
  { bottom: "50%", left: "75%", size: 6, rotate: 40 },
  { bottom: "-5%", left: "85%", size: 2, rotate: -15 },
  { bottom: "19%", left: "77%", size: 1, rotate: 20 },
  { bottom: "19%", left: "30%", size: 1, rotate: 20 },
  { bottom: "1%", left: "40%", size: 3, rotate: -30 },
  { bottom: "44%", left: "99%", size: 3, rotate: 10 },
  { bottom: "6%", left: "97%", size: 6, rotate: 20 },
  { bottom: "48%", left: "90%", size: 7, rotate: 30 },
  { bottom: "10%", left: "98%", size: 2, rotate: 10 },
  { bottom: "40%", left: "101%", size: 2, rotate: 50 },
  { bottom: "44%", left: "100%", size: 3, rotate: 10 },
  { bottom: "8%", left: "4%", size: 2, rotate: 15 },
  { bottom: "12%", left: "10%", size: 4, rotate: -10 },
  { bottom: "20%", left: "115%", size: 4, rotate: 30 },
  { bottom: "19%", left: "125%", size: 6, rotate: 5 },
  { bottom: "38%", left: "135%", size: 1, rotate: -25 },
  { bottom: "-4%", left: "145%", size: 6, rotate: 40 },
  { bottom: "44%", left: "99%", size: 3, rotate: 10 },
  { bottom: "6%", left: "97%", size: 2, rotate: 20 },
  { bottom: "48%", left: "90%", size: 1, rotate: 30 },
  { bottom: "10%", left: "98%", size: 0.5, rotate: 10 },
  { bottom: "40%", left: "101%", size: 1, rotate: 50 },
  { bottom: "44%", left: "100%", size: 1, rotate: 10 },
  { bottom: "8%", left: "110%", size: 4, rotate: 15 },
  { bottom: "12%", left: "120%", size: 4, rotate: -10 },
];

interface LevelGlowProps {
  /** Positioning/size overrides for the 150×150 glow box. */
  className?: string;
  /** Overrides for the blurred circle itself (VIP/legal use a cool tone). */
  glowClassName?: string;
}

/**
 * Decorative light + sparkles sitting behind the 3D level artwork on the KYC
 * level cards. Purely presentational — the caller clips it.
 */
export const LevelGlow = ({ className, glowClassName }: LevelGlowProps) => {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute bottom-0 left-0 z-1 h-[150px] w-[150px]",
        className
      )}
    >
      <div
        className={cn(
          // Softened in light mode: without the blend modes Figma uses, an
          // opaque blur reads as a solid blob on a near-white surface.
          "absolute -bottom-28 left-6 h-full w-full rounded-full bg-[#FF5C00] opacity-60 blur-[50px] dark:opacity-100",
          glowClassName
        )}
      ></div>
      {stars.map((star, index) => (
        <Image
          key={index}
          src="/assets/images/result/result-light-star.webp"
          alt=""
          width={star.size}
          height={star.size}
          className="pointer-events-none absolute opacity-25 select-none"
          style={{
            bottom: star.bottom,
            left: star.left,
            transform: `rotate(${star.rotate ?? 0}deg)`,
          }}
        />
      ))}
    </div>
  );
};
