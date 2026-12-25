export type LivenessPhase =
  | "idle"
  | "initializing"
  | "ready"
  | "recording"
  | "review"
  | "error";

export type PositionHint =
  | "ok"
  | "no-face"
  | "too-far"
  | "too-close"
  | "off-center"
  | "move-up"
  | "move-down"
  | "too-dark"
  | "too-bright";

/**
 * Camera/microphone failures the engine can name itself. Browser rejections
 * from getUserMedia (NotAllowedError, NotReadableError, …) pass through as the
 * original DOMException.
 */
export type LivenessMediaErrorKind =
  | "insecure"
  | "unsupported"
  | "no-camera"
  | "no-microphone"
  | "track-ended";

export class LivenessMediaError extends Error {
  readonly kind: LivenessMediaErrorKind;

  constructor(kind: LivenessMediaErrorKind, message: string) {
    super(message);
    this.name = "LivenessMediaError";
    this.kind = kind;
  }
}

/** Used when the device rejects the preferred 1280x720 front-camera request. */
const RELAXED_MEDIA_CONSTRAINTS: MediaStreamConstraints = {
  video: { facingMode: "user" },
  audio: true,
};

function errorName(error: unknown): string {
  return error instanceof Error ? error.name : "";
}

/**
 * getUserMedia reports a missing camera and a missing microphone with the same
 * NotFoundError. enumerateDevices lists device kinds even before permission is
 * granted, so it tells the two apart.
 */
async function detectMissingDevice(): Promise<"no-camera" | "no-microphone"> {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const hasCamera = devices.some((device) => device.kind === "videoinput");
    const hasMicrophone = devices.some(
      (device) => device.kind === "audioinput"
    );
    if (hasCamera && !hasMicrophone) return "no-microphone";
  } catch {
    // enumerateDevices unavailable: fall through to the camera, the likelier case
  }
  return "no-camera";
}

export interface LivenessEngineOptions {
  videoElement: HTMLVideoElement;
  modelPath: string;
  rotationThreshold?: number;
  recordingMaxMs?: number;
  /** Mean luminance below this → too-dark (0–255). Default 40. */
  darkLuminanceThreshold?: number;
  /** Mean luminance above this → too-bright (0–255). Default 220. */
  brightLuminanceThreshold?: number;
  onPhase?(phase: LivenessPhase): void;
  onHint?(hint: PositionHint): void;
  onRecordingTick?(elapsedMs: number): void;
  onConsentReady?(video: Blob, mimeType: string): void;
  /** Fired when recording is aborted because quality checks failed. */
  onRecordingAborted?(hint: PositionHint): void;
  onError?(error: Error): void;
}

interface FacePosition {
  faceCenterX: number;
  faceCenterY: number;
  videoCenterX: number;
  videoCenterY: number;
  horizontalOffset: number;
  verticalOffset: number;
  sizeRatio: number;
}

interface PositionCheck {
  isValid: boolean;
  message: string;
  position?: FacePosition;
}

interface DetectFaceResult {
  rotationY: number;
  isFrontal: boolean;
  faceImage: Blob | null;
  face: unknown;
  size: [number, number];
  positionCheck: PositionCheck;
}

type FaceDetectionModule = {
  initLibraries(libsPath: string): Promise<void>;
  setupTensorflow(wasmPath: string): Promise<void>;
  loadBlazeFaceModel(modelPath: string): Promise<unknown>;
  detectFace(
    model: unknown,
    videoElement: HTMLVideoElement,
    threshold?: number
  ): Promise<DetectFaceResult | null>;
};

type MediaUtilsModule = {
  getUserMedia(constraints?: MediaStreamConstraints): Promise<MediaStream>;
  releaseMediaStream(stream: MediaStream | null | undefined): void;
  createMediaRecorder(stream: MediaStream, mimeType: string): MediaRecorder;
  isVideoEnabled(stream: MediaStream): boolean;
  isAudioEnabled(stream: MediaStream): boolean;
};

type HelpersModule = {
  TaskQueue: new () => {
    addTask(task: () => void | Promise<void>): void;
  };
};

function ensureTrailingSlash(path: string): string {
  return path.endsWith("/") ? path : `${path}/`;
}

function mapPositionHint(
  positionCheck: PositionCheck | null | undefined,
  videoElement: HTMLVideoElement,
  noFace = false
): PositionHint {
  if (noFace || !positionCheck) return "no-face";
  if (positionCheck.isValid) return "ok";

  const position = positionCheck.position;
  if (!position) return "off-center";

  const { sizeRatio, horizontalOffset, verticalOffset } = position;
  const videoWidth = videoElement.videoWidth || 1;
  const videoHeight = videoElement.videoHeight || 1;
  const horizontalTolerance = videoWidth * 0.2;
  const verticalTolerance = videoHeight * 0.2;

  if (sizeRatio > 1.3) return "too-close";
  if (sizeRatio < 0.4) return "too-far";
  if (Math.abs(horizontalOffset) > horizontalTolerance) return "off-center";
  if (Math.abs(verticalOffset) > verticalTolerance) {
    return verticalOffset < 0 ? "move-down" : "move-up";
  }
  if (sizeRatio < 0.6) return "too-far";
  return "off-center";
}

function sampleMeanLuminance(video: HTMLVideoElement): number | null {
  const w = video.videoWidth;
  const h = video.videoHeight;
  if (!w || !h) return null;

  const sampleW = 64;
  const sampleH = Math.max(1, Math.round((h / w) * sampleW));
  const canvas = document.createElement("canvas");
  canvas.width = sampleW;
  canvas.height = sampleH;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  ctx.drawImage(video, 0, 0, sampleW, sampleH);
  const { data } = ctx.getImageData(0, 0, sampleW, sampleH);
  let sum = 0;
  const pixels = sampleW * sampleH;
  for (let i = 0; i < data.length; i += 4) {
    // Rec. 601 luma
    sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }
  return sum / pixels;
}

/**
 * Headless camera + face-quality engine.
 * No head-rotation liveness / GIF collection — continuous quality checks
 * before and during consent recording.
 */
export class LivenessEngine {
  private readonly videoElement: HTMLVideoElement;
  private readonly modelPath: string;
  private readonly rotationThreshold: number;
  private readonly recordingMaxMs: number;
  private readonly darkLuminanceThreshold: number;
  private readonly brightLuminanceThreshold: number;
  private readonly options: LivenessEngineOptions;

  private phase: LivenessPhase = "idle";
  private stream: MediaStream | null = null;
  private model: unknown = null;
  private mimeType = "video/webm";
  private rafId: number | null = null;
  private loopActive = false;
  private destroyed = false;
  private lastHint: PositionHint = "no-face";
  private discardRecording = false;
  private badQualityStreak = 0;
  private static readonly BAD_QUALITY_ABORT_STREAK = 8;

  private faceDetection: FaceDetectionModule | null = null;
  private mediaUtils: MediaUtilsModule | null = null;
  private taskQueue: {
    addTask(task: () => void | Promise<void>): void;
  } | null = null;

  private mediaRecorder: MediaRecorder | null = null;
  private recordingChunks: Blob[] = [];
  private recordingStartedAt = 0;
  private recordingTickId: ReturnType<typeof setInterval> | null = null;
  private recordingMaxTimeoutId: ReturnType<typeof setTimeout> | null = null;

  constructor(options: LivenessEngineOptions) {
    this.options = options;
    this.videoElement = options.videoElement;
    this.modelPath = ensureTrailingSlash(options.modelPath);
    this.rotationThreshold = options.rotationThreshold ?? 1.8;
    this.recordingMaxMs = options.recordingMaxMs ?? 12_000;
    this.darkLuminanceThreshold = options.darkLuminanceThreshold ?? 40;
    this.brightLuminanceThreshold = options.brightLuminanceThreshold ?? 220;
  }

  async init(): Promise<void> {
    if (this.destroyed) return;

    try {
      this.setPhase("initializing");

      // Checked before the models download, so an unusable browser fails fast
      this.assertMediaSupport();

      const [faceDetection, mediaUtils, helpers] = (await Promise.all([
        import("../vendor/alpha-liveness-sdk/detection/faceDetection.js"),
        import("../vendor/alpha-liveness-sdk/utils/mediaUtils.js"),
        import("../vendor/alpha-liveness-sdk/utils/helpers.js"),
      ])) as unknown as [FaceDetectionModule, MediaUtilsModule, HelpersModule];

      if (this.destroyed) return;

      this.faceDetection = faceDetection;
      this.mediaUtils = mediaUtils;
      this.taskQueue = new helpers.TaskQueue();

      await faceDetection.initLibraries(`${this.modelPath}libs/`);
      if (this.destroyed) return;

      await faceDetection.setupTensorflow(this.modelPath);
      if (this.destroyed) return;

      this.model = await faceDetection.loadBlazeFaceModel(this.modelPath);
      if (this.destroyed) return;

      await this.acquireMedia();
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      this.fail(err);
    }
  }

  /**
   * Requests the camera again after a media failure (permission denied, camera
   * busy, track ended) without reloading the models. Resolves false when the
   * models never loaded — the scripts cannot be injected twice, so the caller
   * has to reload the page instead.
   */
  async retryMedia(): Promise<boolean> {
    if (this.destroyed || !this.model || !this.mediaUtils) return false;

    this.abortRecordingInternal(null);
    this.recordingChunks = [];
    this.mediaRecorder = null;
    this.loopActive = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.releaseStream();

    try {
      this.setPhase("initializing");
      await this.acquireMedia();
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      this.fail(err);
    }
    return true;
  }

  /** Start continuous face/light quality monitoring (no head-turn challenge). */
  start(): void {
    if (this.destroyed || !this.model || !this.stream) return;
    if (this.loopActive || this.phase === "error") return;

    this.loopActive = true;
    this.setPhase("ready");
    this.scheduleDetection();
  }

  startRecording(): void {
    if (this.destroyed || !this.stream || !this.mediaUtils) return;
    if (this.phase !== "ready" && this.phase !== "review") return;
    if (this.lastHint !== "ok") return;

    this.stopRecordingTimers();
    this.recordingChunks = [];
    this.discardRecording = false;

    // TODO: cropped recording via canvas/geometry (SDK asr.js createCroppedVideoStream)
    this.mediaRecorder = this.mediaUtils.createMediaRecorder(
      this.stream,
      this.mimeType
    );
    const recorder = this.mediaRecorder;

    recorder.ondataavailable = (event: BlobEvent) => {
      if (event.data && event.data.size > 0) {
        this.recordingChunks.push(event.data);
      }
    };

    recorder.onstop = () => {
      this.stopRecordingTimers();
      if (this.destroyed) return;

      if (this.discardRecording) {
        this.recordingChunks = [];
        this.discardRecording = false;
        // A media failure or retry may have moved the phase on before this
        // async stop landed; only a quality abort returns to "ready" here
        if (this.phase === "recording") this.setPhase("ready");
        return;
      }

      const blob = new Blob(this.recordingChunks, { type: this.mimeType });
      this.setPhase("review");
      this.options.onConsentReady?.(blob, this.mimeType);
    };

    recorder.onerror = () => {
      this.fail(new Error("MediaRecorder error"));
    };

    this.recordingStartedAt = Date.now();
    this.setPhase("recording");
    recorder.start();

    this.recordingTickId = setInterval(() => {
      this.options.onRecordingTick?.(Date.now() - this.recordingStartedAt);
    }, 100);

    this.recordingMaxTimeoutId = setTimeout(() => {
      this.stopRecording();
    }, this.recordingMaxMs);

    // Keep quality loop running during recording
    if (!this.loopActive) {
      this.loopActive = true;
      this.scheduleDetection();
    }
  }

  stopRecording(): void {
    if (!this.mediaRecorder) return;
    if (this.mediaRecorder.state === "inactive") {
      this.stopRecordingTimers();
      return;
    }
    try {
      this.mediaRecorder.stop();
    } catch {
      // already stopped
    }
    this.stopRecordingTimers();
  }

  retryRecording(): void {
    this.abortRecordingInternal(null);
    this.recordingChunks = [];
    this.mediaRecorder = null;
    this.setPhase("ready");
    if (!this.loopActive && this.model && this.stream) {
      this.loopActive = true;
      this.scheduleDetection();
    }
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.loopActive = false;

    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    this.stopRecordingTimers();

    if (this.mediaRecorder && this.mediaRecorder.state !== "inactive") {
      this.discardRecording = true;
      try {
        this.mediaRecorder.stop();
      } catch {
        // ignore
      }
    }
    this.mediaRecorder = null;
    this.recordingChunks = [];

    this.releaseStream();

    this.model = null;
    this.faceDetection = null;
    this.mediaUtils = null;
    this.taskQueue = null;
  }

  private assertMediaSupport(): void {
    if (typeof navigator.mediaDevices?.getUserMedia === "function") {
      if (typeof MediaRecorder !== "undefined") return;
      throw new LivenessMediaError(
        "unsupported",
        "MediaRecorder is not supported in this browser"
      );
    }
    // Outside a secure context mediaDevices is withheld, not unsupported
    if (!window.isSecureContext) {
      throw new LivenessMediaError(
        "insecure",
        "Camera access requires a secure context"
      );
    }
    throw new LivenessMediaError(
      "unsupported",
      "getUserMedia is not supported in this browser"
    );
  }

  private async acquireMedia(): Promise<void> {
    const mediaUtils = this.mediaUtils;
    if (!mediaUtils) return;

    let stream: MediaStream;
    try {
      stream = await mediaUtils.getUserMedia();
    } catch (error) {
      if (errorName(error) === "OverconstrainedError") {
        stream = await this.getRelaxedUserMedia(mediaUtils);
      } else if (errorName(error) === "NotFoundError") {
        const kind = await detectMissingDevice();
        throw new LivenessMediaError(kind, `Device not found: ${kind}`);
      } else {
        throw error;
      }
    }

    if (this.destroyed) {
      mediaUtils.releaseMediaStream(stream);
      return;
    }

    if (!mediaUtils.isVideoEnabled(stream)) {
      mediaUtils.releaseMediaStream(stream);
      throw new LivenessMediaError(
        "no-camera",
        "Camera track is not available or not enabled"
      );
    }
    if (!mediaUtils.isAudioEnabled(stream)) {
      mediaUtils.releaseMediaStream(stream);
      throw new LivenessMediaError(
        "no-microphone",
        "Microphone track is not available or not enabled"
      );
    }

    this.stream = stream;

    // A track ends when the device is unplugged, the permission is revoked
    // mid-session or the OS takes the camera away; the preview would freeze.
    for (const track of stream.getTracks()) {
      track.addEventListener("ended", this.handleTrackEnded);
    }

    this.mimeType = MediaRecorder.isTypeSupported("video/mp4")
      ? "video/mp4"
      : "video/webm";

    this.videoElement.srcObject = stream;
    await this.waitForLoadedData(this.videoElement);
  }

  private async getRelaxedUserMedia(
    mediaUtils: MediaUtilsModule
  ): Promise<MediaStream> {
    try {
      return await mediaUtils.getUserMedia(RELAXED_MEDIA_CONSTRAINTS);
    } catch (error) {
      if (errorName(error) === "NotFoundError") {
        const kind = await detectMissingDevice();
        throw new LivenessMediaError(kind, `Device not found: ${kind}`);
      }
      throw error;
    }
  }

  private readonly handleTrackEnded = (): void => {
    if (this.destroyed || this.stream === null) return;
    this.abortRecordingInternal(null);
    this.fail(
      new LivenessMediaError("track-ended", "Media track ended unexpectedly")
    );
  };

  private releaseStream(): void {
    if (this.stream) {
      // stop() does not fire "ended", but detach anyway so a stale stream
      // can never fail the engine after a retry
      for (const track of this.stream.getTracks()) {
        track.removeEventListener("ended", this.handleTrackEnded);
      }
      this.mediaUtils?.releaseMediaStream(this.stream);
    }
    this.stream = null;

    if (this.videoElement.srcObject) {
      this.videoElement.srcObject = null;
    }
  }

  private abortRecordingForQuality(hint: PositionHint): void {
    if (this.phase !== "recording") return;
    this.abortRecordingInternal(hint);
  }

  private abortRecordingInternal(hint: PositionHint | null): void {
    this.discardRecording = true;
    this.stopRecordingTimers();

    if (this.mediaRecorder && this.mediaRecorder.state !== "inactive") {
      try {
        this.mediaRecorder.stop();
      } catch {
        // ignore
      }
    } else {
      this.recordingChunks = [];
      this.discardRecording = false;
      if (this.phase === "recording") {
        this.setPhase("ready");
      }
    }

    if (hint) {
      this.emitHint(hint);
      this.options.onRecordingAborted?.(hint);
    }
  }

  private scheduleDetection(): void {
    if (!this.loopActive || this.destroyed || !this.taskQueue) return;
    this.taskQueue.addTask(() => this.runDetectionTick());
  }

  private runDetectionTick(): Promise<void> {
    return new Promise((resolve) => {
      if (!this.loopActive || this.destroyed) {
        resolve();
        return;
      }

      this.rafId = requestAnimationFrame(() => {
        this.rafId = null;
        this.detectOnce()
          .catch((error: unknown) => {
            const err =
              error instanceof Error ? error : new Error(String(error));
            this.fail(err);
          })
          .finally(resolve);
      });
    });
  }

  private async detectOnce(): Promise<void> {
    if (
      !this.loopActive ||
      this.destroyed ||
      !this.model ||
      !this.faceDetection
    ) {
      return;
    }

    // Skip heavy work while reviewing playback
    if (this.phase === "review") {
      this.scheduleDetection();
      return;
    }

    const luminance = sampleMeanLuminance(this.videoElement);
    if (luminance !== null) {
      if (luminance < this.darkLuminanceThreshold) {
        this.handleBadQuality("too-dark");
        this.scheduleDetection();
        return;
      }
      if (luminance > this.brightLuminanceThreshold) {
        this.handleBadQuality("too-bright");
        this.scheduleDetection();
        return;
      }
    }

    const result = await this.faceDetection.detectFace(
      this.model,
      this.videoElement,
      this.rotationThreshold
    );

    if (!result) {
      this.handleBadQuality("no-face");
      this.scheduleDetection();
      return;
    }

    if (result.positionCheck && !result.positionCheck.isValid) {
      const hint = mapPositionHint(result.positionCheck, this.videoElement);
      this.handleBadQuality(hint);
      this.scheduleDetection();
      return;
    }

    this.emitHint("ok");
    this.scheduleDetection();
  }

  private handleBadQuality(hint: PositionHint): void {
    this.emitHint(hint);
    if (this.phase !== "recording") {
      this.badQualityStreak = 0;
      return;
    }
    this.badQualityStreak += 1;
    if (this.badQualityStreak >= LivenessEngine.BAD_QUALITY_ABORT_STREAK) {
      this.badQualityStreak = 0;
      this.abortRecordingForQuality(hint);
    }
  }

  private emitHint(hint: PositionHint): void {
    if (hint === "ok") {
      this.badQualityStreak = 0;
    }
    this.lastHint = hint;
    this.options.onHint?.(hint);
  }

  private stopRecordingTimers(): void {
    if (this.recordingTickId !== null) {
      clearInterval(this.recordingTickId);
      this.recordingTickId = null;
    }
    if (this.recordingMaxTimeoutId !== null) {
      clearTimeout(this.recordingMaxTimeoutId);
      this.recordingMaxTimeoutId = null;
    }
  }

  private waitForLoadedData(video: HTMLVideoElement): Promise<void> {
    if (video.readyState >= 2) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const onLoaded = () => {
        cleanup();
        resolve();
      };
      const onError = () => {
        cleanup();
        reject(new Error("Video failed to load media data"));
      };
      const cleanup = () => {
        video.removeEventListener("loadeddata", onLoaded);
        video.removeEventListener("error", onError);
      };
      video.addEventListener("loadeddata", onLoaded);
      video.addEventListener("error", onError);
    });
  }

  private setPhase(phase: LivenessPhase): void {
    this.phase = phase;
    this.options.onPhase?.(phase);
  }

  private fail(error: Error): void {
    this.loopActive = false;
    this.setPhase("error");
    this.options.onError?.(error);
  }
}
