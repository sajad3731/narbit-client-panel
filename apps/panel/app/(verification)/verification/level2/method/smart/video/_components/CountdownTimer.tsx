"use client";

import { useEffect, useState } from "react";
import "./style.css";

interface CountdownTimerProps {
  /** Starting number, defaults to 3 (counts 3, 2, 1) */
  from?: number;
  /** Called once the countdown reaches 0 */
  onComplete?: () => void;
  /** Whether the countdown should be running */
  active?: boolean;
}

export function CountdownTimer({
  from = 3,
  onComplete,
  active = true,
}: CountdownTimerProps) {
  const [count, setCount] = useState(from);
  const [key, setKey] = useState(0);

  useEffect(() => {
    if (!active) return;

    if (count <= 0) {
      onComplete?.();
      return;
    }

    const timeout = setTimeout(() => {
      setCount((c) => c - 1);
      setKey((k) => k + 1);
    }, 1000);

    return () => clearTimeout(timeout);
  }, [count, active, onComplete]);

  return (
    <div
      className="flex items-center justify-center"
      role="timer"
      aria-live="assertive"
      aria-atomic="true"
    >
      {count > 0 ? (
        <span
          key={key}
          className="countdown-number text-8xl font-bold text-foreground tabular-nums"
        >
          {count}
        </span>
      ) : (
        <span className="countdown-go text-6xl font-bold text-success">
          شروع
        </span>
      )}
    </div>
  );
}
