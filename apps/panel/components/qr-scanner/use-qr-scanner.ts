"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { openScannerStream } from "./camera-stream";
import { isMobileDevice } from "./device-type";

/**
 * `BarcodeDetector` is the native decoder (Chrome, Edge, Android WebView).
 * It is not in lib.dom yet, so declare the slice we use. Safari and Firefox
 * fall back to a dynamically imported ZXing decoder.
 */
interface DetectedBarcode {
  rawValue: string;
}

interface BarcodeDetectorLike {
  detect: (source: CanvasImageSource) => Promise<DetectedBarcode[]>;
}

interface BarcodeDetectorConstructor {
  new (options?: { formats?: string[] }): BarcodeDetectorLike;
  getSupportedFormats?: () => Promise<string[]>;
}

declare global {
  interface Window {
    BarcodeDetector?: BarcodeDetectorConstructor;
  }
}

/** Torch is a non-standard track constraint; declare only what we touch. */
interface TorchCapabilities {
  torch?: boolean;
}

export type QrScannerStatus =
  | "idle"
  | "starting"
  | "scanning"
  | "denied"
  | "unsupported"
  | "insecure"
  | "error";

interface UseQrScannerArgs {
  isActive: boolean;
  /** Called once per decode. Return true to stop scanning (a valid result). */
  onDecode: (rawValue: string) => boolean;
}

export interface QrScannerController {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  status: QrScannerStatus;
  isTorchSupported: boolean;
  isTorchOn: boolean;
  toggleTorch: () => void;
  retry: () => void;
}

const DECODE_INTERVAL_MS = 200;

export function useQrScanner({
  isActive,
  onDecode,
}: UseQrScannerArgs): QrScannerController {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const stoppedRef = useRef(false);
  const onDecodeRef = useRef(onDecode);

  const [status, setStatus] = useState<QrScannerStatus>("idle");
  const [isTorchSupported, setIsTorchSupported] = useState(false);
  const [isTorchOn, setIsTorchOn] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [wasActive, setWasActive] = useState(isActive);

  // Reopening must not inherit the previous session's terminal state (a stale
  // `denied` would render the error placeholder for one frame). Adjusted
  // during render rather than in an effect.
  if (wasActive !== isActive) {
    setWasActive(isActive);
    setStatus("idle");
    // `stoppedRef` is reset by the session effect below, which runs on every
    // activation — refs must not be written during render.
  }

  useEffect(() => {
    onDecodeRef.current = onDecode;
  }, [onDecode]);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setIsTorchOn(false);
  }, []);

  useEffect(() => {
    if (!isActive) return;

    stoppedRef.current = false;
    let timer: number | undefined;
    let cancelled = false;

    const run = async () => {
      if (typeof navigator === "undefined") {
        setStatus("unsupported");
        return;
      }

      // Distinguished from `unsupported` because the fix is completely
      // different. Outside a secure context the browser does not expose
      // `navigator.mediaDevices` at all, so "no camera available" is both wrong
      // and unactionable — the camera is fine, the page just is not on HTTPS.
      // Safari withholds it even on http://localhost, so this fires in dev.
      if (!window.isSecureContext) {
        setStatus("insecure");
        return;
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus("unsupported");
        return;
      }

      setStatus("starting");

      let stream: MediaStream;
      try {
        // One camera per device, no switching: back on mobile, front on
        // desktop. A missing camera surfaces as NotFoundError → `unsupported`.
        stream = await openScannerStream(isMobileDevice());
      } catch (error) {
        if (cancelled) return;
        const name = (error as DOMException)?.name;
        setStatus(
          name === "NotAllowedError" || name === "SecurityError"
            ? "denied"
            : name === "NotFoundError"
              ? "unsupported"
              : "error"
        );
        return;
      }

      if (cancelled) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;

      const [track] = stream.getVideoTracks();
      const capabilities = (track?.getCapabilities?.() ??
        {}) as TorchCapabilities;
      if (!cancelled) setIsTorchSupported(Boolean(capabilities.torch));

      const video = videoRef.current;
      if (!video) return;
      video.srcObject = stream;
      video.setAttribute("playsinline", "true");
      try {
        await video.play();
      } catch {
        // Autoplay rejection still leaves a usable frame source in practice.
      }
      if (cancelled) return;
      setStatus("scanning");

      const handle = (raw: string) => {
        if (stoppedRef.current) return;
        if (onDecodeRef.current(raw)) {
          stoppedRef.current = true;
        }
      };

      if (window.BarcodeDetector) {
        const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
        const tick = async () => {
          if (cancelled || stoppedRef.current) return;
          try {
            const codes = await detector.detect(video);
            const value = codes[0]?.rawValue;
            if (value) handle(value);
          } catch {
            // A dropped frame is not a failure; the next tick retries.
          }
          if (!cancelled && !stoppedRef.current) {
            timer = window.setTimeout(() => void tick(), DECODE_INTERVAL_MS);
          }
        };
        void tick();
        return;
      }

      // Safari / Firefox: pull in the decoder only once we actually need it.
      const { BrowserQRCodeReader } = await import("@zxing/browser");
      if (cancelled) return;
      const reader = new BrowserQRCodeReader(undefined, {
        delayBetweenScanAttempts: DECODE_INTERVAL_MS,
      });
      void reader.decodeFromVideoElement(video, (result) => {
        if (result) handle(result.getText());
      });
    };

    void run();

    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
      stopStream();
    };
  }, [attempt, isActive, stopStream]);

  const toggleTorch = useCallback(() => {
    const [track] = streamRef.current?.getVideoTracks() ?? [];
    if (!track) return;
    const next = !isTorchOn;
    void track
      .applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      })
      .then(() => setIsTorchOn(next))
      .catch(() => setIsTorchSupported(false));
  }, [isTorchOn]);

  const retry = useCallback(() => {
    stoppedRef.current = false;
    setAttempt((prev) => prev + 1);
  }, []);

  return {
    videoRef,
    status,
    isTorchSupported,
    isTorchOn,
    toggleTorch,
    retry,
  };
}
