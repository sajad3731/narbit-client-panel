import { cn } from "@narbit/uikit";
import Image from "next/image";
import React from "react";

interface Props {
  className?: string;
}

interface StarConfig {
  top: string;
  left: string;
  size: number;
  rotate?: number;
}

const stars: StarConfig[] = [
  { top: "8%", left: "4%", size: 10, rotate: 15 },
  { top: "12%", left: "10%", size: 14, rotate: -10 },
  { top: "20%", left: "5%", size: 8, rotate: 30 },
  { top: "19%", left: "12%", size: 6, rotate: 5 },
  { top: "3%", left: "20%", size: 12, rotate: -25 },
  { top: "-4%", left: "30%", size: 8, rotate: 40 },
  { top: "-5%", left: "35%", size: 10, rotate: -15 },
  { top: "9%", left: "30%", size: 7, rotate: 20 },
  { top: "1%", left: "40%", size: 9, rotate: -30 },
  { top: "4%", left: "60%", size: 11, rotate: 10 },
  { top: "6%", left: "65%", size: 11, rotate: 20 },
  { top: "8%", left: "67%", size: 14, rotate: 30 },
  { top: "2%", left: "80%", size: 6, rotate: 10 },
  { top: "10%", left: "85%", size: 11, rotate: 50 },
];

const ResultLight = ({ className }: Props) => {
  return (
    <div className="relative aspect-square w-full overflow-hidden">
      <div
        className={cn(
          "absolute -top-2/5 aspect-[1/0.5] w-full rounded-full blur-[100px]",
          className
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
            top: star.top,
            left: star.left,
            transform: `rotate(${star.rotate ?? 0}deg)`,
          }}
        />
      ))}
    </div>
  );
};

export default ResultLight;
