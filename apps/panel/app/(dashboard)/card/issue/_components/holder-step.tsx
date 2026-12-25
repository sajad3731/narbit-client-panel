"use client";

import React, { useState } from "react";
import { Input, Label } from "@narbit/uikit";
import { Info } from "lucide-react";
import type { CardProduct } from "@narbit/data/card";
import { CardVisual, faceFromProduct } from "../../_components/card-visual";
import {
  HOLDER_NAME_MAX,
  holderNameError,
  normalizeHolderName,
} from "../_data/flow-config";

interface HolderStepProps {
  product: CardProduct | undefined;
  value: string;
  onChange: (value: string) => void;
}

export function HolderStep({ product, value, onChange }: HolderStepProps) {
  const [touched, setTouched] = useState(Boolean(value));
  const error = touched ? holderNameError(value) : null;

  return (
    <div className="flex flex-col gap-5">
      {/* Live preview: the name appears on the card as the user types */}
      <CardVisual
        className="mx-auto max-w-[320px]"
        face={
          product ? faceFromProduct(product, value.trim() || "YOUR NAME") : null
        }
      />

      <div className="flex flex-col gap-2">
        <Label htmlFor="card-holder-name" className="text-sm font-medium">
          نام و نام خانوادگی (انگلیسی)
        </Label>
        <Input
          id="card-holder-name"
          dir="ltr"
          autoComplete="cc-name"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="ALI REZAEI"
          value={value}
          maxLength={HOLDER_NAME_MAX}
          onChange={(e) => onChange(normalizeHolderName(e.target.value))}
          onBlur={() => setTouched(true)}
          aria-invalid={Boolean(error)}
          aria-describedby="card-holder-name-hint"
          className="h-12 font-mono text-base tracking-wider uppercase"
        />
        <div
          id="card-holder-name-hint"
          className="flex items-center justify-between text-[11px]"
        >
          {error ? (
            <span role="alert" className="font-medium text-destructive">
              {error}
            </span>
          ) : (
            <span className="text-muted-foreground">
              فقط حروف انگلیسی و فاصله
            </span>
          )}
          <span className="text-muted-foreground" dir="ltr">
            {value.length}/{HOLDER_NAME_MAX}
          </span>
        </div>
      </div>

      <p className="flex items-start gap-2 rounded-xl bg-primary-foreground p-3 text-xs leading-5 text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} />
        این نام روی کارت ثبت می‌شود و بعداً قابل تغییر نیست. آن را مطابق نام
        انگلیسی گذرنامه یا حساب‌های بین‌المللی خود وارد کنید.
      </p>
    </div>
  );
}
