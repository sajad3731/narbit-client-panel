"use client";

import { useInvalidateProfileUser, useProfileUser } from "@/components/profile";
import { useVerificationLeave } from "@/components/verification/verification-leave-guard";
import { useAuthStore } from "@/lib/auth/auth-store";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import { useCountdown } from "@/lib/hooks/use-countdown";
import {
  getApiErrorMessage,
  getApiErrorStatus,
  useApiRouterTypeKYCIssueKycVideoChallenge,
  useApiRouterTypeKYCSubmitKycVideo,
} from "@narbit/data";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  cn,
  Progress,
  Skeleton,
  useAlphaLiveness,
  type PositionHint,
  CircularProgress,
} from "@narbit/uikit";
import { decimalize } from "@narbit/utils";
import {
  CameraOff,
  ChevronRight,
  CircleAlert,
  Info,
  MicOff,
  Play,
  RotateCw,
  TriangleAlert,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_NATIONAL_CARD_ROUTE,
  DEFAULT_PERSONAL_IMAGE_ROUTE,
} from "../../_lib/routes";
import { CountdownTimer } from "./_components/CountdownTimer";
import {
  type BlockedDevices,
  classifyLivenessError,
  getBlockedDevices,
  getBlockedDevicesLabel,
  getPermissionGuide,
  type MediaFailure,
  watchMediaPermissions,
} from "./_lib/media-access";

const conditions = [
  "بدون کلاه، عینک و با پوشش مناسب عکس بگیرید.",
  "تصویر باید در نور مناسب و شفاف باشد.",
];

type VideoStep = "RECORD" | "CONFIRM";

type VideoConainerStatus =
  | "START"
  | "PLAY"
  | "PERMISSION"
  | "PAUSE"
  | "RECORD"
  | "INITIAL"
  | "ERROR";

const VIDEO_RECORD_COUNTDOWN_LIMITATION = 12;
const RESULT_ROUTE = "/verification/level2/result";

type VideoErrorType = Exclude<MediaFailure, "PERMISSION"> | "SIZE";

interface VideoErrorContent {
  title: string;
  description: string;
  /** Icon and caption inside the circle; the bare warning icon when absent. */
  icon?: LucideIcon;
  caption?: string;
  /** Whether trying again on this device can help. */
  canRetry: boolean;
  /** Offer the normal (photo upload) method, which needs no camera. */
  canFallback: boolean;
}

const ERROR_CONTENT: Record<VideoErrorType, VideoErrorContent> = {
  NETWORK: {
    title: "خطای شبکه",
    description: "لطفا وضعیت اینترنت خود را بررسی کنید.",
    canRetry: true,
    canFallback: false,
  },
  SIZE: {
    title: "حجم بیشتر از حد مجاز",
    description:
      "لطفا تنظیمات دوربین خود را در کمترین حالت قرار دهید و یا از روش دیگری استفاده کنید.",
    canRetry: true,
    canFallback: true,
  },
  NO_CAMERA: {
    title: "عدم دسترسی به دوربین",
    description: "دستگاه شما دوربین ندارد یا دسترسی آن غیرفعال است.",
    icon: CameraOff,
    caption: "دوربین یافت نشد!",
    canRetry: true,
    canFallback: true,
  },
  NO_MICROPHONE: {
    title: "عدم دسترسی به میکروفون",
    description:
      "برای ضبط ویدیو به میکروفون نیاز است. یک میکروفون متصل کنید یا از روش احراز هویت عادی استفاده کنید.",
    icon: MicOff,
    caption: "میکروفون یافت نشد!",
    canRetry: true,
    canFallback: true,
  },
  CAMERA_UNAVAILABLE: {
    title: "دوربین در دسترس نیست",
    description:
      "ممکن است دوربین توسط برنامه یا تب دیگری در حال استفاده باشد. آن را ببندید و دوباره تلاش کنید.",
    icon: CameraOff,
    caption: "دوربین در دسترس نیست!",
    canRetry: true,
    canFallback: false,
  },
  UNSUPPORTED: {
    title: "مرورگر پشتیبانی نمی‌شود",
    description:
      "مرورگر شما امکان ضبط ویدیو را ندارد. صفحه را در آخرین نسخه Chrome یا Safari باز کنید یا از روش احراز هویت عادی استفاده کنید.",
    canRetry: false,
    canFallback: true,
  },
  INSECURE: {
    title: "اتصال ناامن",
    description:
      "دسترسی به دوربین فقط روی اتصال امن (HTTPS) ممکن است. لطفا از طریق آدرس رسمی ناربیت وارد شوید.",
    canRetry: false,
    canFallback: true,
  },
  INTERRUPTED: {
    title: "ارتباط با دوربین قطع شد",
    description:
      "دوربین یا میکروفون در حین کار قطع شد. اتصال یا دسترسی آن را بررسی کنید و دوباره تلاش کنید.",
    canRetry: true,
    canFallback: false,
  },
};

const HINT_MESSAGES: Record<Exclude<PositionHint, "ok">, string> = {
  "no-face": "صورت خود را در کادر قرار دهید",
  "too-far": "به دوربین نزدیک‌تر شوید",
  "too-close": "از دوربین دورتر شوید",
  "off-center": "صورت خود را در مرکز کادر قرار دهید",
  "move-up": "صورت خود را بالاتر بیاورید",
  "move-down": "صورت خود را پایین‌تر بیاورید",
  "too-dark": "نور محیط کافی نیست",
  "too-bright": "نور محیط زیاد است",
};

let isTimerStarted = false;

const Page = () => {
  const { requestLeave } = useVerificationLeave();
  const router = useRouter();
  const invalidateProfileUser = useInvalidateProfileUser();
  const { kycInfo } = useProfileUser();
  const user = useAuthStore((s) => s.user);
  const userUuid = user?.id ?? getStoredUserUuid() ?? "";

  const [step, setStep] = useState<VideoStep>("RECORD");
  const [status, setStatus] = useState<VideoConainerStatus>("INITIAL");
  const [errorType, setErrorType] = useState<VideoErrorType | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isRetryingCamera, setIsRetryingCamera] = useState(false);
  const [blockedDevices, setBlockedDevices] = useState<BlockedDevices>({
    camera: true,
    microphone: true,
  });

  const playbackRef = useRef<HTMLVideoElement | null>(null);
  const recordingStartedRef = useRef(false);
  const retryingCameraRef = useRef(false);

  const {
    videoRef,
    wrapperRef,
    phase,
    hint,
    error: livenessError,
    consentVideo,
    consentMimeType,
    abortedHint,
    canRecord,
    clearAbortedHint,
    startRecording,
    stopRecording,
    retryRecording,
    retryCamera,
  } = useAlphaLiveness({
    recordingMaxMs: VIDEO_RECORD_COUNTDOWN_LIMITATION * 1000,
    autoStartMonitoring: true,
  });

  const { remaining: remainingSeconds, start: startCountdown } = useCountdown();

  const challengeQuery = useApiRouterTypeKYCIssueKycVideoChallenge(userUuid);

  const challenge = challengeQuery.data?.data;
  const attemptUuid = challenge?.kyc_video_attempt_uuid;
  const challengeText = challenge?.kyc_video_challenge_text;

  const { mutateAsync: submitVideo } = useApiRouterTypeKYCSubmitKycVideo();

  const canStartRecord =
    canRecord && status === "INITIAL" && Boolean(attemptUuid);

  // Adjust UI state from engine signals during render
  const [seenError, setSeenError] = useState<Error | null>(null);
  if (livenessError && livenessError !== seenError) {
    setSeenError(livenessError);

    const kind = classifyLivenessError(livenessError);
    if (kind === "PERMISSION") {
      setStep("RECORD");
      setStatus("PERMISSION");
    } else {
      setErrorType(kind);
      setStatus("ERROR");
      setStep("CONFIRM");
    }
  }

  const [seenConsent, setSeenConsent] = useState<Blob | null>(null);
  if (phase === "review" && consentVideo && consentVideo !== seenConsent) {
    setSeenConsent(consentVideo);
    if (step === "RECORD") {
      setStatus("PAUSE");
      setStep("CONFIRM");
    }
  }

  // Quality abort during RECORD/START → return to INITIAL so user can retry
  useEffect(() => {
    if (!abortedHint) return;
    if (status !== "RECORD" && status !== "START") return;
    const id = window.setTimeout(() => {
      setStatus("INITIAL");
      isTimerStarted = false;
      recordingStartedRef.current = false;
    }, 0);
    return () => window.clearTimeout(id);
  }, [abortedHint, status]);

  // A recording keeps running while the page is hidden (app switch, lock
  // screen), capturing a frozen or black frame. Drop it and start over.
  useEffect(() => {
    if (status !== "RECORD" && status !== "START") return;
    const onVisibility = () => {
      if (document.visibilityState !== "hidden") return;
      retryRecording();
      setStatus("INITIAL");
      isTimerStarted = false;
      recordingStartedRef.current = false;
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [status, retryRecording]);

  const resetToRecord = useCallback(() => {
    setSeenConsent(null);
    setSeenError(null);
    setErrorType(null);
    setStep("RECORD");
    setStatus("INITIAL");
    isTimerStarted = false;
  }, []);

  // Re-requests the camera after an engine failure. When the engine cannot
  // recover in place (the models never loaded) only a reload rebuilds it.
  const handleRetryCamera = useCallback(async () => {
    if (retryingCameraRef.current) return;
    retryingCameraRef.current = true;
    setIsRetryingCamera(true);
    resetToRecord();
    try {
      const recovered = await retryCamera();
      if (!recovered) window.location.reload();
    } finally {
      retryingCameraRef.current = false;
      setIsRetryingCamera(false);
    }
  }, [resetToRecord, retryCamera]);

  // Name the refused permission(s), and retry by itself once the user lifts
  // the block in site settings or comes back from the OS settings app
  useEffect(() => {
    if (status !== "PERMISSION") return;
    let active = true;
    void getBlockedDevices().then((devices) => {
      if (active) setBlockedDevices(devices);
    });
    const unwatch = watchMediaPermissions(() => {
      void handleRetryCamera();
    });
    return () => {
      active = false;
      unwatch();
    };
  }, [status, handleRetryCamera]);

  const consentPreviewUrl = useMemo(() => {
    if (!consentVideo) return null;
    return URL.createObjectURL(consentVideo);
  }, [consentVideo]);

  useEffect(() => {
    return () => {
      if (consentPreviewUrl) URL.revokeObjectURL(consentPreviewUrl);
    };
  }, [consentPreviewUrl]);

  // The record clock is armed in `handleCountdownComplete`, not here — see the
  // note there.
  useEffect(() => {
    if (status === "RECORD") {
      if (!recordingStartedRef.current) {
        recordingStartedRef.current = true;
        startRecording();
      }
    } else {
      recordingStartedRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- start countdown/recording only on status transitions
  }, [status]);

  useEffect(() => {
    if (remainingSeconds > 0) {
      isTimerStarted = true;
    }
  }, [remainingSeconds]);

  useEffect(() => {
    if (remainingSeconds !== 0 || status !== "RECORD" || !isTimerStarted) {
      return;
    }
    const id = window.setTimeout(() => {
      stopRecording();
    }, 900);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- stop recording only when the countdown hits zero
  }, [remainingSeconds, status]);

  const ringValue = useMemo(() => {
    if (status === "RECORD") {
      return decimalize(VIDEO_RECORD_COUNTDOWN_LIMITATION)
        .minus(remainingSeconds)
        .dividedBy(VIDEO_RECORD_COUNTDOWN_LIMITATION)
        .mul(100)
        .add((VIDEO_RECORD_COUNTDOWN_LIMITATION - remainingSeconds) * 0.75)
        .toNumber();
    }
    if (isUploading) return 50;
    return 0;
  }, [status, remainingSeconds, isUploading]);

  // Arming the record clock and entering RECORD are one update on purpose.
  // Started from an effect instead, the first RECORD frame would render with
  // `remainingSeconds` still 0 — which `ringValue` reads as "all 12 seconds
  // elapsed" — so the ring flashed full and then unwound. Batched together, the
  // first RECORD render already sees the full 12 seconds and the ring starts
  // empty. Memoized so `CountdownTimer`'s effect does not re-fire `onComplete`
  // on every parent render once its count reaches 0.
  const handleCountdownComplete = useCallback(() => {
    startCountdown(VIDEO_RECORD_COUNTDOWN_LIMITATION);
    setStatus("RECORD");
  }, [startCountdown]);

  const handleBack = () => {
    requestLeave();
  };

  const actionHandler = () => {
    if (status === "INITIAL") {
      if (!canStartRecord) return;
      clearAbortedHint();
      setStatus("START");
    } else if (status === "RECORD") {
      stopRecording();
    }
  };

  const handleRetry = useCallback(() => {
    // The engine failed (camera, permission, models): request the media again
    if (livenessError) {
      void handleRetryCamera();
      return;
    }
    retryRecording();
    resetToRecord();
  }, [livenessError, handleRetryCamera, retryRecording, resetToRecord]);

  // The normal method verifies with an uploaded photo, so it needs no camera.
  // Resume it where this user stands, as the method picker does.
  const handleFallback = useCallback(() => {
    const isNationalCardApproved =
      Boolean(kycInfo?.national_card_file_uuid) &&
      kycInfo?.national_card_assess_type === "APPROVED";
    router.push(
      isNationalCardApproved
        ? DEFAULT_PERSONAL_IMAGE_ROUTE
        : DEFAULT_NATIONAL_CARD_ROUTE
    );
  }, [kycInfo, router]);

  const handleSubmit = useCallback(async () => {
    if (!userUuid || !attemptUuid || !consentVideo) return;
    setIsUploading(true);
    setErrorType(null);
    try {
      const ext = consentMimeType === "video/mp4" ? "mp4" : "webm";
      const file = new File([consentVideo], `consent.${ext}`, {
        type: consentMimeType ?? "video/webm",
      });
      await submitVideo({
        userUuid,
        data: {
          kyc_video_attempt_uuid: attemptUuid,
          video_file: file,
        },
      });
      // The submission moves the KYC level, which gates the result page and the
      // profile/header badges. Awaited, like the other level-2 steps, so the
      // result page does not render the pre-submit level for a frame.
      await invalidateProfileUser();
      router.push(RESULT_ROUTE);
    } catch (err) {
      const statusCode = getApiErrorStatus(err);
      if (statusCode === 413 || statusCode === 422) {
        setErrorType("SIZE");
      } else {
        setErrorType("NETWORK");
      }
      setStatus("ERROR");
      void getApiErrorMessage(err, "fa", "خطا در ارسال ویدیو");
    } finally {
      setIsUploading(false);
    }
  }, [
    userUuid,
    attemptUuid,
    consentVideo,
    consentMimeType,
    submitVideo,
    invalidateProfileUser,
    router,
  ]);

  const displayText = challengeText;

  const showPermission = step === "RECORD" && status === "PERMISSION";
  const showError = step === "CONFIRM" && status === "ERROR";
  const errorContent = showError && errorType ? ERROR_CONTENT[errorType] : null;
  const ErrorIcon = errorContent?.icon ?? TriangleAlert;
  // Upload errors keep the recording, so re-recording is always possible there
  const canRetryError = !livenessError || Boolean(errorContent?.canRetry);
  const blockedDevicesLabel = getBlockedDevicesLabel(blockedDevices);
  const showPlayback =
    step === "CONFIRM" && Boolean(consentPreviewUrl) && !isUploading;
  const showLive = !showPlayback && !isUploading;

  const qualityHint: PositionHint | null =
    abortedHint ??
    (step === "RECORD" && status === "INITIAL" && hint && hint !== "ok"
      ? hint
      : null);

  const qualityMessage =
    qualityHint && qualityHint !== "ok" ? HINT_MESSAGES[qualityHint] : null;

  const showQualityOverlay =
    step === "RECORD" &&
    !showPermission &&
    status !== "START" &&
    Boolean(qualityMessage);

  return (
    <div className="h-full w-full">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleBack}
          className="gap-1"
          data-attr="kyc-level2-smart-video-back-btn-go-back"
          id="kyc-level2-smart-video-back-btn-go-back"
        >
          <ChevronRight className="h-4 w-4 stroke-1" />
          بازگشت
        </Button>
      </div>
      <div className="flex h-[calc(100%-32px)] flex-col items-center pt-6 lg:h-fit">
        <>
          <div className="flex w-full items-center justify-between gap-2">
            <h1 className="text-xl font-bold text-foreground">
              {step === "RECORD" ? "ضبط ویدیو" : "ارسال ویدیو"}
            </h1>
            {step === "RECORD" && (
              <p className="text-base font-bold text-muted-foreground">3/3</p>
            )}
          </div>
          {step === "RECORD" && (
            <Progress value={100} className="mt-2 h-2 rtl:rotate-180" />
          )}
        </>

        <div className="flex h-full w-full flex-col items-center">
          <div
            className={cn(
              "flex w-full flex-col items-center",
              step === "CONFIRM" && "h-full justify-center"
            )}
          >
            <div className="relative mt-4 flex h-[220px] w-[220px] items-center justify-center overflow-hidden">
              <div className="absolute h-full w-full">
                <div
                  className={`relative h-full w-full overflow-hidden rounded-full bg-muted ${
                    step === "RECORD" && status === "START"
                      ? "border border-[#FF5C00]"
                      : showError
                        ? "border border-destructive"
                        : ""
                  }`}
                >
                  <div
                    ref={wrapperRef}
                    className={`alpha-video-wrapper h-full w-full ${
                      showLive && !showPermission && !showError
                        ? ""
                        : "pointer-events-none absolute inset-0 opacity-0"
                    }`}
                  >
                    <video
                      ref={videoRef}
                      autoPlay
                      muted
                      playsInline
                      className="h-full w-full object-cover"
                      style={{ transform: "scaleX(-1)" }}
                    />
                  </div>

                  {showPlayback ? (
                    <video
                      ref={playbackRef}
                      src={consentPreviewUrl ?? undefined}
                      playsInline
                      className="h-full w-full object-cover"
                      style={{ transform: "scaleX(-1)" }}
                      onPlay={() => setStatus("PLAY")}
                      onPause={() => setStatus("PAUSE")}
                      onEnded={() => setStatus("PAUSE")}
                    />
                  ) : null}

                  {isUploading ? (
                    <div className="absolute inset-0 flex h-full w-full items-center justify-center rounded-full bg-muted text-sm font-medium text-foreground">
                      در حال آپلود...
                    </div>
                  ) : null}

                  {showPermission ? (
                    <div className="absolute inset-0 flex h-full w-full flex-col items-center justify-center">
                      <div className="flex items-center gap-x-3">
                        {blockedDevices.camera ? (
                          <CameraOff className="h-10 w-10 stroke-1 text-muted-foreground" />
                        ) : null}
                        {blockedDevices.microphone ? (
                          <MicOff className="h-10 w-10 stroke-1 text-muted-foreground" />
                        ) : null}
                      </div>
                      <div className="mt-3 text-sm font-medium text-foreground">
                        فعال‌سازی دسترسی‌ها
                      </div>
                    </div>
                  ) : null}

                  {showError ? (
                    <div className="absolute inset-0 flex h-full w-full flex-col items-center justify-center">
                      <ErrorIcon className="h-10 w-10 stroke-1 text-destructive" />
                      {errorContent?.caption ? (
                        <div className="mt-3 text-sm font-medium text-foreground">
                          {errorContent.caption}
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  {step === "RECORD" && status === "START" ? (
                    <div className="absolute top-0 left-0 flex h-full w-full items-center justify-center rounded-full bg-muted/40">
                      <CountdownTimer onComplete={handleCountdownComplete} />
                    </div>
                  ) : null}

                  {showQualityOverlay ? (
                    <div className="absolute inset-0 flex h-full w-full items-center justify-center rounded-full bg-black/55 px-4 text-center">
                      <p className="text-xs leading-relaxed font-medium text-white">
                        {abortedHint
                          ? `${qualityMessage}. لطفا دوباره تلاش کنید.`
                          : qualityMessage}
                      </p>
                    </div>
                  ) : null}

                  {step === "CONFIRM" && status === "PAUSE" && !isUploading ? (
                    <div className="absolute top-0 left-0 flex h-full w-full items-center justify-center rounded-full">
                      <button
                        type="button"
                        className="flex h-14 w-14 cursor-pointer! items-center justify-center rounded-full bg-background/70"
                        onClick={() => {
                          void playbackRef.current?.play();
                        }}
                        data-attr="kyc-level2-smart-video-play-btn-replay-recording"
                        id="kyc-level2-smart-video-play-btn-replay-recording"
                      >
                        <Play className="h-5 w-5 fill-foreground text-foreground" />
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
              {step === "RECORD" && (
                <CircularProgress
                  value={ringValue}
                  size={220}
                  showLabel={false}
                  className="pointer-events-none h-full w-full bg-transparent!"
                  trackClassName="stroke-transparent!"
                  strokeWidth={5}
                  progressClassName="stroke-[#FF5C00]"
                />
              )}
            </div>
          </div>

          {step === "RECORD" ? (
            <>
              <div className="mt-4 w-full text-[10px] font-normal text-muted-foreground">
                متن زیر را صدای رسا بخوانید:
              </div>

              <div className="mt-2 w-full rounded-xl bg-muted p-4 text-sm font-medium text-foreground">
                {displayText ? (
                  displayText
                ) : challengeQuery.isError && !challengeQuery.isFetching ? (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-destructive">
                      {getApiErrorMessage(
                        challengeQuery.error,
                        "fa",
                        "دریافت متن با خطا مواجه شد."
                      )}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="shrink-0 gap-1"
                      onClick={() => {
                        void challengeQuery.refetch();
                      }}
                      data-attr="kyc-level2-smart-video-challenge-btn-retry-fetch"
                      id="kyc-level2-smart-video-challenge-btn-retry-fetch"
                    >
                      <RotateCw className="h-4 w-4" />
                      تلاش مجدد
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                )}
              </div>

              {showPermission ? (
                <Alert dir="rtl" className="mt-4">
                  <CircleAlert className="h-4 w-4" />
                  <AlertTitle>{`دسترسی به ${blockedDevicesLabel} داده نشده است`}</AlertTitle>
                  <AlertDescription className="text-xs leading-relaxed text-muted-foreground">
                    {getPermissionGuide(blockedDevicesLabel)}
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="mt-4 flex w-full flex-col gap-y-2 md:pb-6 lg:pb-0">
                  {conditions.map((item) => (
                    <div
                      key={item}
                      className="flex w-full items-center gap-x-2"
                    >
                      <Info className="h-4 w-4 text-muted-foreground" />
                      <div className="text-[10px] font-normal text-muted-foreground">
                        {item}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-auto w-full lg:mt-6">
                {showPermission ? (
                  <>
                    <Button
                      size={"lg"}
                      className="w-full"
                      onClick={handleRetry}
                      disabled={isRetryingCamera}
                      data-attr="kyc-level2-smart-video-permission-btn-retry-access"
                      id="kyc-level2-smart-video-permission-btn-retry-access"
                    >
                      <RotateCw className="h-4 w-4" />
                      تلاش مجدد
                    </Button>
                    <Button
                      variant="ghost"
                      size={"lg"}
                      className="mt-2.5 w-full"
                      onClick={handleFallback}
                      data-attr="kyc-level2-smart-video-permission-btn-use-default-method"
                      id="kyc-level2-smart-video-permission-btn-use-default-method"
                    >
                      استفاده از احراز هویت عادی
                    </Button>
                  </>
                ) : (
                  <Button
                    size={"lg"}
                    className="w-full"
                    onClick={actionHandler}
                    disabled={
                      status === "START" ||
                      (status === "INITIAL" && !canStartRecord)
                    }
                    data-attr="kyc-level2-smart-video-record-btn-toggle-recording"
                    id="kyc-level2-smart-video-record-btn-toggle-recording"
                  >
                    {status === "INITIAL" ? (
                      <>
                        <div className="h-4 w-4 rounded-full bg-destructive"></div>
                        شروع ضبط
                      </>
                    ) : (
                      <>
                        <div className="h-3 w-3 rounded-sm bg-background"></div>
                        پایان
                      </>
                    )}
                  </Button>
                )}
              </div>
            </>
          ) : (
            <>
              {errorContent && (
                <Alert variant="destructive" dir="rtl" className="mt-4">
                  <CircleAlert className="h-4 w-4" />
                  <AlertTitle>{errorContent.title}</AlertTitle>
                  <AlertDescription className="flex flex-col gap-2">
                    {errorContent.description}
                  </AlertDescription>
                </Alert>
              )}

              <div className="mt-auto w-full lg:mt-6">
                {canRetryError && (
                  <Button
                    variant={"secondary"}
                    size={"lg"}
                    className="w-full"
                    onClick={handleRetry}
                    disabled={isUploading || isRetryingCamera}
                    data-attr="kyc-level2-smart-video-retry-btn-record-again"
                    id="kyc-level2-smart-video-retry-btn-record-again"
                  >
                    <Undo2 className="h-4 w-4" />
                    ضبط مجدد ویدیو
                  </Button>
                )}

                {errorContent?.canFallback && (
                  <Button
                    size={"lg"}
                    className={cn("w-full", canRetryError && "mt-2.5")}
                    onClick={handleFallback}
                    data-attr="kyc-level2-smart-video-error-btn-use-default-method"
                    id="kyc-level2-smart-video-error-btn-use-default-method"
                  >
                    استفاده از احراز هویت عادی
                  </Button>
                )}

                {status !== "ERROR" && (
                  <Button
                    size={"lg"}
                    className="mt-2.5 w-full"
                    onClick={handleSubmit}
                    disabled={!attemptUuid || !consentVideo || isUploading}
                    data-attr="kyc-level2-smart-video-submit-btn-submit-video"
                    id="kyc-level2-smart-video-submit-btn-submit-video"
                  >
                    تایید و ارسال
                  </Button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Page;
