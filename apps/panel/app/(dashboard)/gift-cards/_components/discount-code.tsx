"use client";

import React, { useRef, useState } from "react";
import { Button, cn, Skeleton, Spinner } from "@narbit/uikit";
import { GIFT_CARD_DISCOUNT_CODE_MAX_LENGTH } from "@narbit/data/gift-card";
import {
  Check,
  ChevronDown,
  CircleAlert,
  RotateCw,
  TicketPercent,
  X,
} from "lucide-react";
import { DISCOUNT_TEXT_CLASS } from "../_lib/discount";

const AMBER_TEXT_CLASS = "text-[#a16207] dark:text-[#facc15]";

const ICON_BUTTON_CLASS =
  "flex size-11 shrink-0 touch-manipulation items-center justify-center rounded-lg text-muted-foreground transition-colors outline-none hover:bg-primary/5 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring";

export interface DiscountCodeProps {
  /** The code attached to this purchase, or null while there is none. */
  code: string | null;
  /**
   * How the attached code prices the current selection: still being priced,
   * taking money off, or kept but not counted.
   */
  state: "pricing" | "active" | "inactive";
  /** One line under the code: its terms, or why it is not counted. */
  note?: string;
  /** Set when pricing failed for a reason another try can fix. */
  onRetry?: () => void;
  /** Resolves true once the server accepts the code. */
  onApply: (code: string) => Promise<boolean>;
  isApplying: boolean;
  /** Why the last code was refused. */
  error: string | null;
  onErrorClear: () => void;
  onRemove: () => void;
}

/**
 * Discount code for a gift card purchase. Most buyers have none, so the field
 * stays folded behind one row; an attached code replaces it with a coupon that
 * says what it does and can be taken off again.
 */
export function DiscountCode({
  code,
  state,
  note,
  onRetry,
  onApply,
  isApplying,
  error,
  onErrorClear,
  onRemove,
}: DiscountCodeProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [submittedEmpty, setSubmittedEmpty] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  // Applying swaps the form for the coupon under the focused control, and
  // removing swaps it back: focus has to follow.
  const focusCouponRef = useRef(false);

  const message = submittedEmpty ? "کد تخفیف را وارد کنید." : error;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isApplying) return;
    const value = draft.trim();
    if (!value) {
      setSubmittedEmpty(true);
      inputRef.current?.focus();
      return;
    }
    focusCouponRef.current = true;
    const applied = await onApply(value);
    if (!applied) {
      focusCouponRef.current = false;
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  };

  const remove = () => {
    // The field reopens holding the code, so taking it off is one tap to undo.
    setDraft(code ?? "");
    setOpen(true);
    onRemove();
  };

  const inactive = state === "inactive";
  const announcement = !code
    ? ""
    : state === "active"
      ? `کد تخفیف ${code} اعمال شد. ${note ?? ""}`
      : inactive
        ? `کد تخفیف ${code} اعمال نشد. ${note ?? ""}`
        : "";

  return (
    <div className="flex w-full flex-col">
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      {code ? (
        <div
          role="group"
          aria-label="کد تخفیف"
          aria-busy={state === "pricing"}
          className={cn(
            "flex items-center gap-3 rounded-xl border border-dashed py-1.5 ps-3 pe-1 motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in-0 motion-safe:slide-in-from-top-1",
            inactive
              ? "border-[rgba(234,179,8,0.55)] bg-[rgba(234,179,8,0.1)]"
              : "border-[rgba(34,197,94,0.5)] bg-[rgba(34,197,94,0.08)]"
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-lg",
              inactive
                ? cn("bg-[rgba(234,179,8,0.16)]", AMBER_TEXT_CLASS)
                : cn("bg-[rgba(34,197,94,0.14)]", DISCOUNT_TEXT_CLASS)
            )}
          >
            <TicketPercent className="size-5" strokeWidth={1.5} />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 py-1">
            <div className="flex min-w-0 items-center gap-2">
              <span
                dir="ltr"
                translate="no"
                className="gc-latin truncate text-sm font-bold tracking-wide text-primary"
              >
                {code}
              </span>
              {/* Still shown while a known code is priced for the next
                  selection, so the coupon does not blink on every change. */}
              {(state === "active" || (state === "pricing" && note)) && (
                <span
                  className={cn(
                    "flex shrink-0 items-center gap-0.5 text-[11px] font-medium",
                    DISCOUNT_TEXT_CLASS
                  )}
                >
                  <Check
                    aria-hidden="true"
                    className="size-3"
                    strokeWidth={2.5}
                  />
                  اعمال شد
                </span>
              )}
            </div>
            {note ? (
              <p
                className={cn(
                  "text-xs leading-5",
                  inactive ? AMBER_TEXT_CLASS : "text-muted-foreground"
                )}
              >
                {note}
              </p>
            ) : (
              <Skeleton className="my-0.5 h-4 w-32" />
            )}
          </div>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              aria-label="بررسی دوباره کد تخفیف"
              id="gift-card-discount-retry"
              data-attr="gift-card-discount-retry"
              className={ICON_BUTTON_CLASS}
            >
              <RotateCw aria-hidden="true" className="size-[18px]" />
            </button>
          )}
          <button
            ref={(element) => {
              if (element && focusCouponRef.current) {
                focusCouponRef.current = false;
                element.focus();
              }
            }}
            type="button"
            onClick={remove}
            aria-label="حذف کد تخفیف"
            id="gift-card-discount-remove"
            data-attr="gift-card-discount-remove"
            className={ICON_BUTTON_CLASS}
          >
            <X aria-hidden="true" className="size-[18px]" />
          </button>
        </div>
      ) : (
        <>
          <button
            type="button"
            onClick={() => {
              setOpen((current) => !current);
              setSubmittedEmpty(false);
            }}
            aria-expanded={open}
            aria-controls="gift-card-discount-panel"
            id="gift-card-discount-toggle"
            data-attr="gift-card-discount-toggle"
            className="-my-1 flex min-h-11 w-full touch-manipulation items-center justify-between gap-4 rounded-lg text-start outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background [&:hover_svg:last-child]:text-primary"
          >
            <span className="flex items-center gap-2 text-sm font-bold text-primary lg:text-base">
              <TicketPercent
                aria-hidden="true"
                className="size-5 shrink-0 text-[#ff5c00]"
                strokeWidth={1.5}
              />
              کد تخفیف دارید؟
            </span>
            <ChevronDown
              aria-hidden="true"
              className={cn(
                "size-5 shrink-0 text-muted-foreground transition-[transform,color] duration-200 motion-reduce:transition-none",
                open && "rotate-180"
              )}
            />
          </button>

          {open && (
            <form
              id="gift-card-discount-panel"
              onSubmit={(event) => void submit(event)}
              noValidate
              className="mt-3 flex flex-col gap-2 motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in-0 motion-safe:slide-in-from-top-1 lg:mt-4"
            >
              <label htmlFor="gift-card-discount-input" className="sr-only">
                کد تخفیف
              </label>
              <div
                className={cn(
                  "flex h-12 items-center gap-2 rounded-xl border bg-background ps-3 pe-1.5 transition-[border-color,box-shadow] duration-150 motion-reduce:transition-none lg:h-14 lg:ps-4 lg:pe-2",
                  message
                    ? "border-destructive has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-destructive/25"
                    : "border-muted hover:border-muted-foreground/40 has-[input:focus-visible]:border-primary has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-ring/40"
                )}
              >
                <input
                  ref={inputRef}
                  id="gift-card-discount-input"
                  data-attr="gift-card-discount-input"
                  name="discount_code"
                  type="text"
                  // The buyer just asked for this field: put the caret in it.
                  autoFocus
                  dir="ltr"
                  translate="no"
                  value={draft}
                  onChange={(event) => {
                    setDraft(event.target.value);
                    setSubmittedEmpty(false);
                    if (error) onErrorClear();
                  }}
                  readOnly={isApplying}
                  maxLength={GIFT_CARD_DISCOUNT_CODE_MAX_LENGTH}
                  autoComplete="off"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="done"
                  // The trailing mark keeps the ellipsis on the Persian side
                  // of this left-to-right field.
                  placeholder={"کد تخفیف را وارد کنید…‏"}
                  aria-invalid={message ? true : undefined}
                  aria-describedby={
                    message ? "gift-card-discount-error" : undefined
                  }
                  className="gc-latin h-full min-w-0 flex-1 bg-transparent text-right text-base font-medium tracking-wide text-primary outline-none placeholder:[font-family:IRANYekanXFaNum,sans-serif] placeholder:font-normal placeholder:tracking-normal placeholder:text-muted-foreground/70"
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={isApplying}
                  aria-busy={isApplying}
                  id="gift-card-discount-apply"
                  data-attr="gift-card-discount-apply"
                  className="h-9 min-w-[4.5rem] touch-manipulation px-4 text-sm lg:h-10"
                >
                  {isApplying ? (
                    <Spinner className="size-4" aria-label="در حال بررسی کد…" />
                  ) : (
                    "اعمال کد"
                  )}
                </Button>
              </div>
              {message && (
                <p
                  id="gift-card-discount-error"
                  role="alert"
                  className="flex items-start gap-1.5 text-xs leading-5 text-destructive"
                >
                  <CircleAlert
                    aria-hidden="true"
                    className="mt-[3px] size-3.5 shrink-0"
                  />
                  {message}
                </p>
              )}
            </form>
          )}
        </>
      )}
    </div>
  );
}
