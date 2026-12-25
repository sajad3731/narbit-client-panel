"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, Progress } from "@narbit/uikit";
import { Copy, EyeOff, RotateCcw } from "lucide-react";
import type { RevealedCardDetails } from "@narbit/data/card";
import { formatPan } from "../_lib/format";

interface CardDetailsPanelProps {
  details: RevealedCardDetails;
  onHide: () => void;
  onFlip: () => void;
  flipped: boolean;
}

function CopyRow({
  label,
  value,
  copyValue,
}: {
  label: string;
  value: string;
  copyValue?: string;
}) {
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(copyValue ?? value);
      toast.success(`${label} کپی شد.`);
    } catch {
      toast.error("کپی ناموفق بود.");
    }
  };
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <div className="flex items-center gap-1">
        <span
          dir="ltr"
          className="font-mono text-sm font-semibold tracking-wide text-foreground"
        >
          {value}
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 text-muted-foreground"
          onClick={() => void handleCopy()}
          aria-label={`کپی ${label}`}
        >
          <Copy className="size-4" strokeWidth={1.5} />
        </Button>
      </div>
    </div>
  );
}

/**
 * Sensitive details after an OTP reveal. Auto-hides at `expiresAt`; the
 * progress bar shows the time left so the hide never comes as a surprise.
 */
export function CardDetailsPanel({
  details,
  onHide,
  onFlip,
  flipped,
}: CardDetailsPanelProps) {
  const expiresAt = new Date(details.expiresAt).getTime();
  const [total] = useState(() => Math.max(1, expiresAt - Date.now()));
  const [left, setLeft] = useState(() => Math.max(0, expiresAt - Date.now()));

  useEffect(() => {
    const id = window.setInterval(() => {
      const ms = Math.max(0, expiresAt - Date.now());
      setLeft(ms);
      if (ms === 0) onHide();
    }, 250);
    return () => window.clearInterval(id);
  }, [expiresAt, onHide]);

  const seconds = Math.ceil(left / 1000);

  return (
    <section
      aria-label="مشخصات کارت"
      className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-background p-4"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-foreground">مشخصات کارت</h2>
        <span className="text-[11px] text-muted-foreground" aria-live="polite">
          پنهان‌سازی خودکار تا {seconds} ثانیه
        </span>
      </div>
      <Progress value={(left / total) * 100} className="h-1" aria-hidden />

      <div className="flex flex-col divide-y divide-border/50">
        <CopyRow
          label="شماره کارت"
          value={formatPan(details.pan)}
          copyValue={details.pan}
        />
        <CopyRow
          label="تاریخ انقضا"
          value={`${details.expMonth}/${details.expYear}`}
        />
        <CopyRow label="CVV2" value={details.cvv} />
        <CopyRow label="نام دارنده" value={details.holderName} />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={onFlip} className="gap-2">
          <RotateCcw className="size-4" strokeWidth={1.5} />
          {flipped ? "روی کارت" : "پشت کارت"}
        </Button>
        <Button variant="outline" onClick={onHide} className="gap-2">
          <EyeOff className="size-4" strokeWidth={1.5} />
          پنهان کن
        </Button>
      </div>
      <p className="text-[11px] leading-5 text-muted-foreground">
        این اطلاعات را فقط در درگاه‌های پرداخت معتبر وارد کنید. ناربیت هرگز CVV2
        کارت شما را درخواست نمی‌کند.
      </p>
    </section>
  );
}
