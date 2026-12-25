"use client";

import React, { useEffect, useRef, useState } from "react";

type Props = {
  /** Total seconds remaining when the timer mounts */
  initialSeconds: number;
  /** Called once when the countdown reaches zero */
  onComplete?: () => void;
};

type TimeParts = {
  hours: string;
  minutes: string;
  seconds: string;
};

const secondsToParts = (totalSeconds: number): TimeParts => {
  const clamped = Math.max(0, totalSeconds);
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = Math.floor(clamped % 60);

  return {
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
  };
};

/**
 * Single digit that slides + fades in whenever its value changes.
 * Keyed remount handles animation retrigger — no manual class toggling needed.
 */
const AnimatedDigit = ({ digit }: { digit: string }) => {
  return (
    <span className="relative inline-block h-[1em] w-[0.6em] overflow-hidden align-top">
      <span
        key={digit}
        className="campaign-timer-digit absolute inset-0 flex items-center justify-center"
      >
        {digit}
      </span>
    </span>
  );
};

const AnimatedNumber = ({ value }: { value: string }) => {
  return (
    <span className="inline-flex" dir="ltr">
      {value.split("").map((char, index) => (
        <AnimatedDigit key={index} digit={char} />
      ))}
    </span>
  );
};

type TimeUnitProps = {
  value: string;
  label: string;
};

const TimeUnit = ({ value, label }: TimeUnitProps) => {
  return (
    <div className="flex h-12 w-12 flex-col items-center justify-center rounded-sm bg-primary-foreground">
      <div className="text-base leading-none font-semibold text-foreground">
        <AnimatedNumber value={value} />
      </div>
      <div className="mt-1 text-[8px] font-normal text-muted-foreground">
        {label}
      </div>
    </div>
  );
};

const CampaignTimer = ({ initialSeconds, onComplete }: Props) => {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const onCompleteRef = useRef(onComplete);
  const isFinished = secondsLeft <= 0;

  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  useEffect(() => {
    if (isFinished) return;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onCompleteRef.current?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isFinished]);

  const { hours, minutes, seconds } = secondsToParts(secondsLeft);

  return (
    <div
      className="flex items-center gap-x-1"
      role="timer"
      aria-live="off"
      aria-label={`${hours} ساعت و ${minutes} دقیقه و ${seconds} ثانیه باقی مانده`}
    >
      <TimeUnit value={seconds} label="ثانیه" />
      <div>:</div>
      <TimeUnit value={minutes} label="دقیقه" />
      <div>:</div>
      <TimeUnit value={hours} label="ساعت" />

      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .campaign-timer-digit {
            animation: campaign-timer-digit-in 300ms ease-out;
          }
        }

        @keyframes campaign-timer-digit-in {
          from {
            transform: translateY(60%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default CampaignTimer;
