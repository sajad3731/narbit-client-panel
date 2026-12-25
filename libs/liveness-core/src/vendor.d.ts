/** Ambient types for vendored Alpha Liveness SDK JS modules. */

declare module "*/vendor/alpha-liveness-sdk/detection/faceDetection.js" {
  export interface FacePosition {
    faceCenterX: number;
    faceCenterY: number;
    videoCenterX: number;
    videoCenterY: number;
    horizontalOffset: number;
    verticalOffset: number;
    sizeRatio: number;
  }

  export interface PositionCheck {
    isValid: boolean;
    message: string;
    position?: FacePosition;
  }

  export interface DetectFaceResult {
    rotationY: number;
    isFrontal: boolean;
    faceImage: Blob | null;
    face: unknown;
    size: [number, number];
    positionCheck: PositionCheck;
  }

  export function initLibraries(libsPath: string): Promise<void>;
  export function setupTensorflow(wasmPath: string): Promise<void>;
  export function loadBlazeFaceModel(modelPath: string): Promise<unknown>;
  export function isFaceProperlyPositioned(
    face: unknown,
    videoElement: HTMLVideoElement
  ): PositionCheck;
  export function detectFace(
    model: unknown,
    videoElement: HTMLVideoElement,
    threshold?: number
  ): Promise<DetectFaceResult | null>;
}

declare module "*/vendor/alpha-liveness-sdk/detection/gifEncoder.js" {
  export interface GifCanvas {
    canvas: HTMLCanvasElement;
    width: number;
    height: number;
  }

  export interface FrameData {
    index: Uint8Array;
    width: number;
    height: number;
    palette: Uint8Array;
  }

  export function createGifCanvas(
    videoElement: HTMLVideoElement,
    maxHeight?: number
  ): GifCanvas;
  export function captureFrame(
    canvas: HTMLCanvasElement,
    videoElement: HTMLVideoElement
  ): FrameData;
  export function generateGif(
    frames: Array<FrameData | undefined | null | false>
  ): Blob;
  export function calculateReferenceIndex(
    rotationY: number,
    threshold: number,
    numFrames: number
  ): number;
}

declare module "*/vendor/alpha-liveness-sdk/utils/mediaUtils.js" {
  export function getUserMedia(
    constraints?: MediaStreamConstraints
  ): Promise<MediaStream>;
  export function releaseMediaStream(
    stream: MediaStream | null | undefined
  ): void;
  export function createMediaRecorder(
    stream: MediaStream,
    mimeType: string
  ): MediaRecorder;
  export function isVideoEnabled(stream: MediaStream): boolean;
  export function isAudioEnabled(stream: MediaStream): boolean;
}

declare module "*/vendor/alpha-liveness-sdk/utils/helpers.js" {
  export class TaskQueue {
    constructor();
    addTask(task: () => void | Promise<void>): void;
    processQueue(): Promise<void>;
  }
  export function dataURItoBlob(dataURI: string): Blob;
}

declare module "*/vendor/alpha-liveness-sdk/gifenc.js" {
  export function GIFEncoder(): {
    writeFrame: (
      index: Uint8Array,
      width: number,
      height: number,
      opts: { palette: Uint8Array }
    ) => void;
    finish: () => void;
    bytes: () => Uint8Array;
  };
  export function quantize(
    data: Uint8ClampedArray,
    maxColors: number
  ): Uint8Array;
  export function applyPalette(
    data: Uint8ClampedArray,
    palette: Uint8Array
  ): Uint8Array;
}
