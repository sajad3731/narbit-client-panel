"use client";

import React, { useMemo, useState } from "react";
import { Button, cn, SearchBar } from "@narbit/uikit";
import { Check, ChevronDown } from "lucide-react";
import type { GiftCardRegion } from "@narbit/data/gift-card";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { formatFaceValue } from "../_lib/format";
import { FlagCircle } from "./flag-circle";

/** The face values a brand sells in one country, in that country's currency. */
export interface RegionAmountRange {
  min: string;
  max: string;
  currency: string;
}

interface RegionSelectProps {
  regions: GiftCardRegion[] | undefined;
  value: string;
  onChange: (code: string) => void;
  /** Limit choices to the regions the brand sells in. */
  allowed?: readonly string[];
  /** Amounts on sale per country code, printed under each country's name. */
  ranges?: Readonly<Record<string, RegionAmountRange | undefined>>;
}

/** `مبالغ: $10 تا $100`; a single amount is not a range. */
function AmountRange({ range }: { range: RegionAmountRange }) {
  const amount = (value: string) => (
    <span dir="ltr" className="gc-latin">
      {formatFaceValue(value, range.currency)}
    </span>
  );
  return (
    <span className="text-[11px] font-normal text-muted-foreground sm:text-xs">
      {Number(range.min) === Number(range.max) ? (
        <>مبلغ: {amount(range.min)}</>
      ) : (
        <>
          مبالغ: {amount(range.min)} تا {amount(range.max)}
        </>
      )}
    </span>
  );
}

function regionLabel(region: GiftCardRegion) {
  return (
    <>
      {region.nameFa} <span dir="ltr">({region.currency})</span>
    </>
  );
}

/** The country field and its picker. A choice applies on "تأیید منطقه". */
export function RegionSelect({
  regions,
  value,
  onChange,
  allowed,
  ranges,
}: RegionSelectProps) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [pending, setPending] = useState(value);
  const current = regions?.find((r) => r.code === value);

  const options = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (regions ?? []).filter(
      (r) =>
        (!allowed || allowed.includes(r.code)) &&
        (!needle ||
          r.nameFa.includes(needle) ||
          r.nameEn.toLowerCase().includes(needle) ||
          r.code.toLowerCase() === needle ||
          r.currency.toLowerCase() === needle)
    );
  }, [regions, allowed, q]);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    setQ("");
    if (next) setPending(value);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => handleOpenChange(true)}
        aria-haspopup="dialog"
        aria-label={`کشور: ${current?.nameFa ?? value}. تغییر کشور`}
        className="group flex w-full touch-manipulation items-center justify-between rounded-xl border border-muted bg-background px-4 py-2 transition-colors outline-none hover:border-muted-foreground/40 focus-visible:ring-2 focus-visible:ring-ring"
        id="gift-card-region-select"
        data-attr="gift-card-region-select"
      >
        <span className="flex items-center gap-2 lg:gap-4">
          <FlagCircle
            code={current?.code}
            fallback={current?.flag}
            size={24}
            className="lg:hidden"
          />
          <FlagCircle
            code={current?.code}
            fallback={current?.flag}
            size={32}
            className="hidden lg:inline-flex"
          />
          <span className="text-sm font-medium text-primary">
            {current ? regionLabel(current) : value}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className="size-[18px] text-muted-foreground transition-transform duration-200 group-hover:translate-y-0.5 motion-reduce:transition-none lg:size-5"
        />
      </button>

      <DrawerOrModal
        open={open}
        onOpenChange={handleOpenChange}
        title="انتخاب منطقه"
        dialogContentClassName="max-w-[440px] gap-6"
      >
        <div className="flex flex-col gap-4 pb-2 sm:gap-6 sm:pb-0" dir="rtl">
          <p className="text-xs text-muted-foreground sm:text-sm">
            گیفت کارت فقط روی حساب همان منطقه قابل استفاده است.
          </p>
          <SearchBar
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onClear={() => setQ("")}
            placeholder="جستجوی کشور..."
            clearAriaLabel="پاک کردن"
            aria-label="جستجوی کشور"
            className="h-9 rounded-xl border-muted bg-primary-foreground text-[13px] sm:h-14 sm:text-sm"
            id="gift-card-region-search"
          />
          <ul
            role="radiogroup"
            aria-label="انتخاب منطقه"
            className="flex max-h-[46dvh] flex-col gap-2 overflow-y-auto"
          >
            {options.map((r) => {
              const selected = r.code === pending;
              const range = ranges?.[r.code];
              return (
                <li key={r.code}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setPending(r.code)}
                    id={`gift-card-region-option-${r.code}`}
                    data-attr="gift-card-region-option"
                    className={cn(
                      "flex w-full touch-manipulation items-center gap-2 rounded-xl px-4 py-2 text-right transition-[color,background-color,border-color,transform] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.99] motion-reduce:transition-none sm:gap-4 sm:p-4",
                      selected
                        ? "border border-[#ff5c00] bg-[rgba(255,92,0,0.08)]"
                        : "border border-muted bg-background hover:border-muted-foreground/40"
                    )}
                  >
                    <FlagCircle
                      code={r.code}
                      fallback={r.flag}
                      size={28}
                      className="sm:hidden"
                    />
                    <FlagCircle
                      code={r.code}
                      fallback={r.flag}
                      size={32}
                      className="hidden sm:inline-flex"
                    />
                    <span className="flex flex-1 flex-col gap-0.5 text-[13px] font-medium text-primary sm:text-sm">
                      <span>{regionLabel(r)}</span>
                      {range && <AmountRange range={range} />}
                    </span>
                    <span
                      aria-hidden
                      className={cn(
                        "flex size-5 shrink-0 items-center justify-center rounded-full",
                        selected
                          ? "bg-[#ff5c00] text-white"
                          : "border-[1.5px] border-border"
                      )}
                    >
                      {selected && (
                        <Check
                          className="size-3.5 motion-safe:animate-in motion-safe:duration-150 motion-safe:zoom-in-50"
                          strokeWidth={2.5}
                        />
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
            {!options.length && (
              <li className="py-8 text-center text-xs text-muted-foreground">
                کشوری پیدا نشد.
              </li>
            )}
          </ul>
          <Button
            className="h-10 w-full sm:h-14"
            disabled={!options.some((r) => r.code === pending)}
            onClick={() => {
              if (pending !== value) onChange(pending);
              handleOpenChange(false);
            }}
            id="gift-card-region-confirm"
            data-attr="gift-card-region-confirm"
          >
            تأیید منطقه
          </Button>
        </div>
      </DrawerOrModal>
    </>
  );
}
