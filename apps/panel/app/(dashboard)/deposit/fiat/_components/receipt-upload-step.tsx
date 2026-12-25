"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Button, Input, Label } from "@narbit/uikit";
import { Info, RefreshCw, Upload } from "lucide-react";
import {
  digitsOnly,
  formatIrt,
  parseIrt,
  isZeroIrt,
  type Irt,
  decimalize,
} from "@narbit/utils";
import {
  apiRouterTypeFIATUploadManualDepositReceipt,
  getApiRouterTypeFIATSearchFiatConfigsQueryKey,
  useApiRouterTypeFIATSearchFiatConfigs,
} from "@narbit/data";
import {
  RECEIPT_ALLOWED_MIME,
  RECEIPT_MAX_SIZE_BYTES,
  type ReceiptUploadState,
} from "../_data/types";
import { ReceiptDropzoneSkeleton } from "./receipt-dropzone-skeleton";

interface ReceiptUploadStepProps {
  userUuid: string;
  amountToman: Irt | null;
  trackingCode: string;
  receipt: ReceiptUploadState;
  /** Optional: a parent-supplied error (e.g. from submit), shown under the receipt field. */
  errorMessage?: string | null;
  onAmountChange: (amount: Irt | null) => void;
  onTrackingCodeChange: (trackingCode: string) => void;
  onReceiptChange: (state: ReceiptUploadState) => void;
  onErrorMessageChange?: (message: string | null) => void;
  /** Optional: lets the parent disable the "continue" button while the form is invalid. */
  onValidityChange?: (isValid: boolean) => void;
}

const HINT =
  "فیش واریزی باید شامل اطلاعات مهم مثل مبلغ، نام و شماره پیگیری باشد.";

const ERROR_INPUT_CLASS =
  "border-destructive focus-visible:ring-destructive/30 focus-visible:border-destructive";

function FieldError({ id, message }: { id: string; message?: string | null }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-xs text-destructive">
      {message}
    </p>
  );
}

export function ReceiptUploadStep({
  userUuid,
  amountToman,
  trackingCode,
  receipt,
  onAmountChange,
  onTrackingCodeChange,
  onReceiptChange,
  onErrorMessageChange,
  onValidityChange,
}: ReceiptUploadStepProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [amountTouched, setAmountTouched] = useState(false);
  const [trackingTouched, setTrackingTouched] = useState(false);
  const [receiptError, setReceiptError] = useState<string | null>(null);

  const previewUrl = receipt.kind === "preview" ? receipt.previewUrl : null;

  const { data } = useApiRouterTypeFIATSearchFiatConfigs(userUuid, undefined, {
    query: {
      enabled: !!userUuid,
      queryKey: getApiRouterTypeFIATSearchFiatConfigsQueryKey(userUuid),
    },
  });

  const manualFiatDepositConfig = data?.data.items.find(
    (item) => item.transfer_method_type === "MANUAL"
  );

  // API value is in Rial -> convert to Toman
  const minimumDepositToman = manualFiatDepositConfig
    ? decimalize(manualFiatDepositConfig.minimum_deposit_amount).dividedBy(10)
    : null;

  // ---- Validation (derived) ----
  const isBelowMinimum =
    amountToman !== null &&
    minimumDepositToman !== null &&
    decimalize(amountToman).lessThan(minimumDepositToman);

  const amountError: string | null = (() => {
    if (!amountTouched) return null;
    if (amountToman === null) return "مبلغ واریزی را وارد کنید.";
    if (isBelowMinimum && minimumDepositToman) {
      return `حداقل مبلغ واریزی ${formatIrt(
        parseIrt(minimumDepositToman.toFixed())
      )} تومان است.`;
    }
    return null;
  })();

  const trackingError: string | null =
    trackingTouched && trackingCode.trim() === ""
      ? "شماره پیگیری را وارد کنید."
      : null;

  const receiptFieldError = receiptError ?? null;

  const isValid =
    amountToman !== null &&
    !isBelowMinimum &&
    trackingCode.trim() !== "" &&
    receipt.kind === "preview" &&
    !receiptFieldError;

  useEffect(() => {
    onValidityChange?.(isValid);
  }, [isValid, onValidityChange]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const setReceiptErrorSynced = useCallback(
    (message: string | null) => {
      setReceiptError(message);
      onErrorMessageChange?.(message);
    },
    [onErrorMessageChange]
  );

  const triggerFileSelect = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;

      if (!(RECEIPT_ALLOWED_MIME as readonly string[]).includes(file.type)) {
        setReceiptErrorSynced(
          "فرمت فایل مجاز نیست. از JPG، PNG یا TIFF استفاده کنید."
        );
        return;
      }
      if (file.size > RECEIPT_MAX_SIZE_BYTES) {
        setReceiptErrorSynced("حجم فایل بیش از ۵ مگابایت است.");
        return;
      }

      setReceiptErrorSynced(null);
      onReceiptChange({ kind: "loading" });
      const previewUrl = URL.createObjectURL(file);
      apiRouterTypeFIATUploadManualDepositReceipt(userUuid, {
        receipt: file,
      })
        .then((res) => {
          onReceiptChange({
            kind: "preview",
            file,
            previewUrl,
            fileUuid: res.data.file_uuid,
          });
        })
        .catch(() => {
          URL.revokeObjectURL(previewUrl);
          onReceiptChange({ kind: "empty" });
          setReceiptErrorSynced(
            "بارگذاری تصویر فیش با خطا مواجه شد. دوباره تلاش کنید."
          );
        });
    },
    [setReceiptErrorSynced, onReceiptChange, userUuid]
  );

  const handleAmountChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const raw = event.target.value;
      if (raw === "") {
        onAmountChange(null);
        return;
      }
      const parsed = parseIrt(raw);
      onAmountChange(isZeroIrt(parsed) ? null : parsed);
    },
    [onAmountChange]
  );

  const handleTrackingChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onTrackingCodeChange(digitsOnly(event.target.value).slice(0, 24));
    },
    [onTrackingCodeChange]
  );

  const amountErrorId = "deposit-fiat-amount-error";
  const trackingErrorId = "deposit-fiat-tracking-error";
  const receiptErrorId = "deposit-fiat-receipt-error";

  return (
    <div className="flex flex-col gap-4" dir="rtl">
      <div className="space-y-1.5">
        <Label
          htmlFor="deposit-fiat-amount-input-enter-amount"
          className="text-xs font-medium text-foreground"
        >
          مبلغ واریزی
        </Label>
        <div className="relative">
          <Input
            id="deposit-fiat-amount-input-enter-amount"
            data-attr="deposit-fiat-amount-input-enter-amount"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="۲۰۰,000,000 تومان"
            value={amountToman === null ? "" : formatIrt(amountToman)}
            onChange={handleAmountChange}
            onBlur={() => setAmountTouched(true)}
            aria-invalid={!!amountError}
            aria-describedby={amountError ? amountErrorId : undefined}
            className={`h-11 ${amountError ? ERROR_INPUT_CLASS : ""}`}
            dir="rtl"
          />
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-xs text-muted-foreground select-none">
            تومان
          </span>
        </div>
        <FieldError id={amountErrorId} message={amountError} />
      </div>

      <div className="space-y-1.5">
        <Label
          htmlFor="deposit-fiat-tracking-input-enter-tracking-code"
          className="text-xs font-medium text-foreground"
        >
          شماره پیگیری
        </Label>
        <Input
          id="deposit-fiat-tracking-input-enter-tracking-code"
          data-attr="deposit-fiat-tracking-input-enter-tracking-code"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="۰۲۱۴۵۶۷۸۹۰۱"
          value={trackingCode}
          onChange={handleTrackingChange}
          onBlur={() => setTrackingTouched(true)}
          aria-invalid={!!trackingError}
          aria-describedby={trackingError ? trackingErrorId : undefined}
          className={`h-11 ${trackingError ? ERROR_INPUT_CLASS : ""}`}
          dir="rtl"
        />
        <FieldError id={trackingErrorId} message={trackingError} />
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium text-foreground">تصویر فیش واریزی</p>

        <input
          ref={fileInputRef}
          type="file"
          accept={RECEIPT_ALLOWED_MIME.join(",")}
          className="hidden"
          onChange={handleFileChange}
        />

        <ReceiptDropzone
          state={receipt}
          onPickFile={triggerFileSelect}
          hasError={!!receiptFieldError}
          describedBy={receiptFieldError ? receiptErrorId : undefined}
        />

        <FieldError id={receiptErrorId} message={receiptFieldError} />

        <div className="flex items-center gap-2 text-right text-[11px] leading-4 text-muted-foreground">
          <Info className="size-4 shrink-0" />
          <span className="flex-1">{HINT}</span>
        </div>
      </div>
    </div>
  );
}

interface ReceiptDropzoneProps {
  state: ReceiptUploadState;
  onPickFile: () => void;
  hasError?: boolean;
  describedBy?: string;
}

function ReceiptDropzone({
  state,
  onPickFile,
  hasError,
  describedBy,
}: ReceiptDropzoneProps) {
  if (state.kind === "loading") {
    return <ReceiptDropzoneSkeleton />;
  }

  if (state.kind === "preview") {
    return (
      <div
        className={`relative h-[170px] w-full overflow-hidden rounded-xl border bg-muted/40 ${
          hasError ? "border-destructive" : "border-border"
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- blob/object URL preview; next/image unsupported */}
        <img
          src={state.previewUrl}
          alt="پیش‌نمایش فیش واریزی"
          className="size-full object-contain"
        />
        <div className="absolute bottom-2 left-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onPickFile}
            className="gap-1.5"
            data-attr="deposit-fiat-receipt-replace-btn-replace-receipt-image"
            id="deposit-fiat-receipt-replace-btn-replace-receipt-image"
          >
            <RefreshCw className="size-4" />
            تغییر تصویر
          </Button>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onPickFile}
      aria-describedby={describedBy}
      className={`flex h-[170px] w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-muted/30 text-center text-muted-foreground transition-colors hover:bg-muted/50 ${
        hasError
          ? "border-destructive hover:border-destructive"
          : "border-border hover:border-muted-foreground/50"
      }`}
      data-attr="deposit-fiat-receipt-dropzone-upload-receipt-image"
      id="deposit-fiat-receipt-dropzone-upload-receipt-image"
    >
      <Upload strokeWidth={1.5} className="size-6 text-foreground" />
      <p className="text-xs font-bold text-foreground">بارگذاری تصویر</p>
      <p className="text-[10px] text-muted-foreground">
        حداکثر 5 مگابایت و با فرمت‌های JPG, PNG, TIFF
      </p>
    </button>
  );
}
