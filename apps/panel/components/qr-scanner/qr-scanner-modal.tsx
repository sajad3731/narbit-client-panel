"use client";

import React, { useCallback, useState } from "react";
import {
  CameraOff,
  Check,
  CircleAlert,
  Flashlight,
  FlashlightOff,
  ScanLine,
  X,
} from "lucide-react";
import { Button, cn, Spinner } from "@narbit/uikit";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useQrScanner } from "./use-qr-scanner";

export interface QrScannerLabels {
  title: string;
  close: string;
  /** Shown under the viewfinder while the camera is live. */
  hint: string;
  starting: string;
  denied: string;
  deniedHelp: string;
  unsupported: string;
  /** Page is not a secure context — camera APIs are absent, not blocked. */
  insecure: string;
  error: string;
  retry: string;
  torchOn: string;
  torchOff: string;
  /** Shown when a code decodes but is not valid for the current selection. */
  invalid: string;
  success: string;
  cancel: string;
}

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  labels: QrScannerLabels;
  /**
   * Validates and normalizes a decoded payload. Return null to reject it and
   * keep scanning — the caller owns what "valid" means for its network.
   */
  onScan: (rawValue: string) => string | null;
  /** Called with the accepted value once the success state has been shown. */
  onAccept: (value: string) => void;
}

const ACCEPT_DELAY_MS = 450;

export function QrScannerModal({
  isOpen,
  onClose,
  labels,
  onScan,
  onAccept,
}: QrScannerModalProps) {
  const [isInvalid, setIsInvalid] = useState(false);
  const [isAccepted, setIsAccepted] = useState(false);

  const handleDecode = useCallback(
    (rawValue: string) => {
      const value = onScan(rawValue);
      if (!value) {
        setIsInvalid(true);
        return false;
      }
      setIsInvalid(false);
      setIsAccepted(true);
      // Let the success state land before the sheet closes, so the scan reads
      // as confirmed rather than as the modal vanishing.
      window.setTimeout(() => {
        onAccept(value);
        onClose();
        setIsAccepted(false);
      }, ACCEPT_DELAY_MS);
      return true;
    },
    [onAccept, onClose, onScan]
  );

  const { videoRef, status, isTorchSupported, isTorchOn, toggleTorch, retry } =
    useQrScanner({ isActive: isOpen, onDecode: handleDecode });

  const isLive = status === "scanning";

  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      dialogContentClassName="max-w-[420px]"
      title={
        <div className="flex w-full items-center justify-between">
          <div className="text-xl font-bold text-foreground">
            {labels.title}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-6! w-6! items-center justify-center border-none! text-foreground transition-colors outline-none"
            aria-label={labels.close}
            autoFocus={false}
            data-attr="withdraw-crypto-qr-scanner-close-btn-close-scanner"
            id="withdraw-crypto-qr-scanner-close-btn-close-scanner"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
      }
      showCloseButton={false}
    >
      <div className="w-full">
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-black">
          <video
            ref={videoRef}
            className={cn(
              "size-full object-cover transition-opacity duration-300",
              isLive ? "opacity-100" : "opacity-0"
            )}
            muted
            playsInline
            aria-hidden="true"
          />

          {isLive ? (
            <Viewfinder isAccepted={isAccepted} />
          ) : (
            <ScannerPlaceholder
              status={status}
              labels={labels}
              onRetry={retry}
            />
          )}
        </div>

        <p
          className="mt-4 text-center text-xs font-medium text-muted-foreground"
          aria-live="polite"
        >
          {isAccepted
            ? labels.success
            : isInvalid
              ? labels.invalid
              : isLive
                ? labels.hint
                : ""}
        </p>

        {isInvalid && !isAccepted ? (
          <div className="mt-3 flex items-center gap-x-2 rounded-lg border border-destructive/40 bg-destructive/5 px-3 py-2">
            <CircleAlert className="size-4 shrink-0 text-destructive" />
            <span className="text-xs font-medium text-destructive">
              {labels.invalid}
            </span>
          </div>
        ) : null}

        {isLive && isTorchSupported ? (
          <div className="mt-4 flex items-center justify-center gap-x-3">
            <ScannerControl
              label={isTorchOn ? labels.torchOff : labels.torchOn}
              isActive={isTorchOn}
              onClick={toggleTorch}
              analyticsId="withdraw-crypto-qr-scanner-torch-btn-toggle-torch"
            >
              {isTorchOn ? (
                <Flashlight className="size-5" />
              ) : (
                <FlashlightOff className="size-5" />
              )}
            </ScannerControl>
          </div>
        ) : null}

        <Button
          variant="outline"
          className="mt-6 w-full"
          onClick={onClose}
          data-attr="withdraw-crypto-qr-scanner-cancel-btn-close-scanner"
          id="withdraw-crypto-qr-scanner-cancel-btn-close-scanner"
        >
          {labels.cancel}
        </Button>
      </div>
    </DrawerOrModal>
  );
}

/** Corner brackets + sweeping line over a dimmed surround. */
function Viewfinder({ isAccepted }: { isAccepted: boolean }) {
  const corner = "absolute size-8 border-orange-600 transition-colors";
  return (
    <div className="pointer-events-none absolute inset-0">
      {/* The cutout is a huge outward shadow from the clear centre square. */}
      <div className="absolute inset-[14%] rounded-2xl shadow-[0_0_0_9999px_rgba(0,0,0,0.55)]" />

      <div
        className={cn(
          "absolute inset-[14%] rounded-2xl transition-colors duration-200",
          isAccepted && "bg-emerald-500/20"
        )}
      >
        <div
          className={cn(
            corner,
            "start-0 top-0 rounded-ss-2xl border-s-2 border-t-2",
            isAccepted && "border-emerald-400"
          )}
        />
        <div
          className={cn(
            corner,
            "end-0 top-0 rounded-se-2xl border-e-2 border-t-2",
            isAccepted && "border-emerald-400"
          )}
        />
        <div
          className={cn(
            corner,
            "start-0 bottom-0 rounded-es-2xl border-s-2 border-b-2",
            isAccepted && "border-emerald-400"
          )}
        />
        <div
          className={cn(
            corner,
            "end-0 bottom-0 rounded-ee-2xl border-e-2 border-b-2",
            isAccepted && "border-emerald-400"
          )}
        />

        {isAccepted ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-emerald-500 text-white">
              <Check className="size-6" />
            </div>
          </div>
        ) : (
          <div className="absolute inset-0 overflow-hidden rounded-2xl">
            <div className="qr-scan-line absolute inset-x-2 top-0 h-full motion-reduce:hidden">
              <div className="h-0.5 w-full rounded-full bg-gradient-to-r from-transparent via-orange-500 to-transparent" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ScannerPlaceholder({
  status,
  labels,
  onRetry,
}: {
  status: ReturnType<typeof useQrScanner>["status"];
  labels: QrScannerLabels;
  onRetry: () => void;
}) {
  if (status === "idle" || status === "starting") {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/80">
        <Spinner className="size-6" />
        <p className="text-xs font-medium">{labels.starting}</p>
      </div>
    );
  }

  const isDenied = status === "denied";
  const message = isDenied
    ? labels.denied
    : status === "unsupported"
      ? labels.unsupported
      : status === "insecure"
        ? labels.insecure
        : labels.error;

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-8 text-center">
      {isDenied ? (
        <CameraOff className="size-10 stroke-1 text-white/70" />
      ) : (
        <ScanLine className="size-10 stroke-1 text-white/70" />
      )}
      <p className="text-sm font-medium text-white">{message}</p>
      {isDenied ? (
        <p className="text-xs font-normal text-white/60">{labels.deniedHelp}</p>
      ) : null}
      {status === "error" || isDenied ? (
        <Button
          variant="secondary"
          size="sm"
          className="mt-2"
          onClick={onRetry}
          data-attr="withdraw-crypto-qr-scanner-retry-btn-retry-camera"
          id="withdraw-crypto-qr-scanner-retry-btn-retry-camera"
        >
          {labels.retry}
        </Button>
      ) : null}
    </div>
  );
}

function ScannerControl({
  label,
  isActive,
  onClick,
  children,
  analyticsId,
}: {
  label: string;
  isActive?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  /** PostHog analytics id — see docs/ANALYTICS_IDS.md. */
  analyticsId?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={isActive}
      data-attr={analyticsId}
      id={analyticsId}
      className={cn(
        "flex size-11 items-center justify-center rounded-full border border-border text-foreground transition-colors",
        "hover:border-orange-600 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none",
        isActive && "border-orange-600 text-orange-600"
      )}
    >
      {children}
    </button>
  );
}

export default QrScannerModal;
