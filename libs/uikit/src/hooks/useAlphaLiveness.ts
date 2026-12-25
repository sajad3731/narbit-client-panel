"use client";

import {
  LivenessEngine,
  type LivenessPhase,
  type PositionHint,
} from "@narbit/liveness-core";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";

const DEFAULT_MODEL_PATH = "/alpha-liveness/models/";

export interface UseAlphaLivenessOptions {
  modelPath?: string;
  rotationThreshold?: number;
  recordingMaxMs?: number;
  /** When true, start quality monitoring after init. Default true. */
  autoStartMonitoring?: boolean;
}

export interface UseAlphaLivenessResult {
  videoRef: RefObject<HTMLVideoElement | null>;
  wrapperRef: RefObject<HTMLDivElement | null>;
  phase: LivenessPhase;
  hint: PositionHint | null;
  error: Error | null;
  consentVideo: Blob | null;
  consentMimeType: string | null;
  /** Last quality failure that aborted an in-progress recording (null if none). */
  abortedHint: PositionHint | null;
  /** True when camera is ready and last quality check passed. */
  canRecord: boolean;
  clearAbortedHint: () => void;
  start: () => void;
  startRecording: () => void;
  stopRecording: () => void;
  retryRecording: () => void;
  /**
   * Requests the camera and microphone again after a media error. Resolves
   * false when the engine cannot recover in place (models never loaded) and
   * the page has to be reloaded.
   */
  retryCamera: () => Promise<boolean>;
  reset: () => void;
}

/**
 * StrictMode-safe camera + face-quality hook (no head-turn liveness).
 * Defers engine.destroy() so React double-invoke does not tear down
 * the stream between the fake unmount and remount.
 */
export function useAlphaLiveness(
  options: UseAlphaLivenessOptions = {}
): UseAlphaLivenessResult {
  const {
    modelPath = DEFAULT_MODEL_PATH,
    rotationThreshold = 1.8,
    recordingMaxMs = 12_000,
    autoStartMonitoring = true,
  } = options;

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<LivenessEngine | null>(null);
  const destroyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listenersActiveRef = useRef(false);

  const [phase, setPhase] = useState<LivenessPhase>("idle");
  const [hint, setHint] = useState<PositionHint | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [consentVideo, setConsentVideo] = useState<Blob | null>(null);
  const [consentMimeType, setConsentMimeType] = useState<string | null>(null);
  const [abortedHint, setAbortedHint] = useState<PositionHint | null>(null);
  const [hasVideoEl, setHasVideoEl] = useState(false);

  const objectUrlsRef = useRef<string[]>([]);

  const revokeObjectUrls = useCallback(() => {
    for (const url of objectUrlsRef.current) {
      URL.revokeObjectURL(url);
    }
    objectUrlsRef.current = [];
  }, []);

  useEffect(() => {
    if (videoRef.current) {
      setHasVideoEl(true);
      return;
    }
    const id = window.setInterval(() => {
      if (videoRef.current) {
        setHasVideoEl(true);
        window.clearInterval(id);
      }
    }, 16);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!hasVideoEl) return;
    const video = videoRef.current;
    if (!video) return;

    if (destroyTimerRef.current !== null) {
      clearTimeout(destroyTimerRef.current);
      destroyTimerRef.current = null;
    }

    listenersActiveRef.current = true;

    if (!engineRef.current) {
      const engine = new LivenessEngine({
        videoElement: video,
        modelPath,
        rotationThreshold,
        recordingMaxMs,
        onPhase: (next) => {
          if (!listenersActiveRef.current) return;
          setPhase(next);
        },
        onHint: (next) => {
          if (!listenersActiveRef.current) return;
          setHint(next);
        },
        onConsentReady: (blob, mime) => {
          if (!listenersActiveRef.current) return;
          setConsentVideo(blob);
          setConsentMimeType(mime);
        },
        onRecordingAborted: (abortHint) => {
          if (!listenersActiveRef.current) return;
          setConsentVideo(null);
          setConsentMimeType(null);
          setAbortedHint(abortHint);
        },
        onError: (err) => {
          if (!listenersActiveRef.current) return;
          setError(err);
        },
      });

      engineRef.current = engine;

      void (async () => {
        await engine.init();
        if (engineRef.current !== engine) return;
        if (!listenersActiveRef.current) return;
        if (autoStartMonitoring) {
          engine.start();
        }
      })();
    }

    return () => {
      listenersActiveRef.current = false;
      destroyTimerRef.current = setTimeout(() => {
        destroyTimerRef.current = null;
        const engine = engineRef.current;
        if (engine) {
          engine.destroy();
          engineRef.current = null;
        }
        revokeObjectUrls();
      }, 0);
    };
  }, [
    hasVideoEl,
    modelPath,
    rotationThreshold,
    recordingMaxMs,
    autoStartMonitoring,
    revokeObjectUrls,
  ]);

  const start = useCallback(() => {
    engineRef.current?.start();
  }, []);

  const startRecording = useCallback(() => {
    setAbortedHint(null);
    engineRef.current?.startRecording();
  }, []);

  const stopRecording = useCallback(() => {
    engineRef.current?.stopRecording();
  }, []);

  const retryRecording = useCallback(() => {
    setConsentVideo(null);
    setConsentMimeType(null);
    setAbortedHint(null);
    engineRef.current?.retryRecording();
  }, []);

  const retryCamera = useCallback(async () => {
    const engine = engineRef.current;
    if (!engine) return false;
    setConsentVideo(null);
    setConsentMimeType(null);
    setAbortedHint(null);
    setError(null);
    setHint(null);
    const recovered = await engine.retryMedia();
    if (!recovered) return false;
    if (engineRef.current === engine && autoStartMonitoring) {
      engine.start();
    }
    return true;
  }, [autoStartMonitoring]);

  const clearAbortedHint = useCallback(() => {
    setAbortedHint(null);
  }, []);

  const reset = useCallback(() => {
    revokeObjectUrls();
    setConsentVideo(null);
    setConsentMimeType(null);
    setAbortedHint(null);
    setError(null);
    setHint(null);
    engineRef.current?.retryRecording();
    engineRef.current?.start();
  }, [revokeObjectUrls]);

  // Clear abort banner once face/quality is ok again
  if (abortedHint && hint === "ok") {
    setAbortedHint(null);
  }

  const canRecord = phase === "ready" && hint === "ok";

  return {
    videoRef,
    wrapperRef,
    phase,
    hint,
    error,
    consentVideo,
    consentMimeType,
    abortedHint,
    canRecord,
    clearAbortedHint,
    start,
    startRecording,
    stopRecording,
    retryRecording,
    retryCamera,
    reset,
  };
}
