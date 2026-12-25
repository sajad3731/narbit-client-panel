import { isNativeApp } from "@/lib/native";

/** Camera/microphone failures the video step distinguishes in the UI. */
export type MediaFailure =
  | "PERMISSION"
  | "NO_CAMERA"
  | "NO_MICROPHONE"
  | "CAMERA_UNAVAILABLE"
  | "UNSUPPORTED"
  | "INSECURE"
  | "INTERRUPTED"
  | "NETWORK";

const PERMISSION_ERROR_NAMES = [
  "notallowederror",
  "permissiondeniederror",
  "securityerror",
];
const MISSING_DEVICE_ERROR_NAMES = ["notfounderror", "devicesnotfounderror"];
// The camera exists but cannot be opened: held by another app or tab, a
// hardware/driver fault, or no mode matching even the relaxed constraints.
const UNAVAILABLE_ERROR_NAMES = [
  "notreadableerror",
  "trackstarterror",
  "aborterror",
  "overconstrainederror",
  "constraintnotsatisfiederror",
];
const UNAVAILABLE_MESSAGES = [
  "could not start video source",
  "video failed to load media data",
];

const MEDIA_ERROR_KIND_TO_FAILURE: Record<string, MediaFailure> = {
  insecure: "INSECURE",
  unsupported: "UNSUPPORTED",
  "no-camera": "NO_CAMERA",
  "no-microphone": "NO_MICROPHONE",
  "track-ended": "INTERRUPTED",
};

export const classifyLivenessError = (error: Error): MediaFailure => {
  // Failures the engine names itself (see LivenessMediaError). Matched by name
  // rather than instanceof so a duplicated module instance cannot break it.
  if (error.name === "LivenessMediaError") {
    const kind = (error as Error & { kind?: string }).kind ?? "";
    return MEDIA_ERROR_KIND_TO_FAILURE[kind] ?? "CAMERA_UNAVAILABLE";
  }

  const name = error.name.toLowerCase();
  const message = error.message.toLowerCase();

  if (
    PERMISSION_ERROR_NAMES.includes(name) ||
    message.includes("permission") ||
    message.includes("denied") ||
    message.includes("not allowed")
  ) {
    return "PERMISSION";
  }

  if (MISSING_DEVICE_ERROR_NAMES.includes(name)) return "NO_CAMERA";

  if (
    UNAVAILABLE_ERROR_NAMES.includes(name) ||
    UNAVAILABLE_MESSAGES.some((text) => message.includes(text))
  ) {
    return "CAMERA_UNAVAILABLE";
  }

  if (message.includes("mediarecorder")) return "INTERRUPTED";

  // Everything else comes from downloading the face-detection models
  return "NETWORK";
};

export interface BlockedDevices {
  camera: boolean;
  microphone: boolean;
}

const BOTH_BLOCKED: BlockedDevices = { camera: true, microphone: true };

type MediaPermissionName = "camera" | "microphone";

const queryPermission = async (
  name: MediaPermissionName
): Promise<PermissionStatus | null> => {
  try {
    return await navigator.permissions.query({ name });
  } catch {
    // Firefox and older Safari reject these names
    return null;
  }
};

const queryMediaPermissions = async (): Promise<
  [PermissionStatus | null, PermissionStatus | null]
> => {
  if (typeof navigator === "undefined" || !navigator.permissions?.query) {
    return [null, null];
  }
  return Promise.all([
    queryPermission("camera"),
    queryPermission("microphone"),
  ]);
};

/**
 * Which of the two permissions is not granted. getUserMedia rejects the whole
 * request when either is refused, so the error alone cannot say which one.
 * When the Permissions API cannot answer, both are reported.
 */
export const getBlockedDevices = async (): Promise<BlockedDevices> => {
  const [camera, microphone] = await queryMediaPermissions();
  if (!camera || !microphone) return BOTH_BLOCKED;

  const blocked = {
    camera: camera.state !== "granted",
    microphone: microphone.state !== "granted",
  };
  // Both granted yet getUserMedia was refused (e.g. an OS-level block): the
  // browser cannot tell which one, so ask for both
  return blocked.camera || blocked.microphone ? blocked : BOTH_BLOCKED;
};

/**
 * Calls `onUnblocked` when neither permission is "denied" any more — after the
 * user changes the site setting, or returns from the OS settings app. Only
 * reacts to changes, never to the initial state, so a dismissed prompt does
 * not re-open itself in a loop.
 */
export const watchMediaPermissions = (
  onUnblocked: () => void
): (() => void) => {
  let disposed = false;
  let statuses: (PermissionStatus | null)[] = [];

  const check = async () => {
    const [camera, microphone] = await queryMediaPermissions();
    if (disposed) return;
    // Without the Permissions API, coming back to the page is the only signal
    const unblocked =
      camera && microphone
        ? camera.state !== "denied" && microphone.state !== "denied"
        : true;
    if (unblocked) onUnblocked();
  };

  const onChange = () => {
    void check();
  };

  const onVisibility = () => {
    if (document.visibilityState === "visible") void check();
  };

  void queryMediaPermissions().then((result) => {
    if (disposed) return;
    statuses = result;
    for (const status of statuses) {
      status?.addEventListener("change", onChange);
    }
  });
  document.addEventListener("visibilitychange", onVisibility);

  return () => {
    disposed = true;
    for (const status of statuses) {
      status?.removeEventListener("change", onChange);
    }
    document.removeEventListener("visibilitychange", onVisibility);
  };
};

export const getBlockedDevicesLabel = ({
  camera,
  microphone,
}: BlockedDevices): string => {
  if (camera && !microphone) return "دوربین";
  if (microphone && !camera) return "میکروفون";
  return "دوربین و میکروفون";
};

type GuidePlatform =
  | "native"
  | "ios-safari"
  | "ios-other"
  | "android"
  | "desktop";

const detectGuidePlatform = (): GuidePlatform => {
  if (isNativeApp()) return "native";
  const ua = navigator.userAgent;
  // iPadOS reports a desktop Mac user agent; touch support gives it away
  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
  if (isIos) {
    return /CriOS|FxiOS|EdgiOS|OPiOS|YaBrowser/.test(ua)
      ? "ios-other"
      : "ios-safari";
  }
  if (/Android/.test(ua)) return "android";
  return "desktop";
};

/** Where to re-enable a blocked permission, in the user's own browser/app. */
export const getPermissionGuide = (devicesLabel: string): string => {
  switch (detectGuidePlatform()) {
    case "native":
      return `به «تنظیمات» گوشی بروید، برنامه ناربیت را انتخاب کنید و دسترسی ${devicesLabel} را فعال کنید. سپس به برنامه برگردید و «تلاش مجدد» را بزنید.`;
    case "ios-safari":
      return `در نوار آدرس روی «aA» بزنید، «تنظیمات وب‌سایت» را باز کنید و دسترسی ${devicesLabel} را روی «اجازه» قرار دهید. سپس «تلاش مجدد» را بزنید.`;
    case "ios-other":
      return `به «تنظیمات» گوشی بروید، مرورگر خود را انتخاب کنید و دسترسی ${devicesLabel} را روشن کنید. سپس به این صفحه برگردید و «تلاش مجدد» را بزنید.`;
    case "android":
      return `روی آیکون کنار آدرس سایت بزنید، «مجوزها» را باز کنید و دسترسی ${devicesLabel} را مجاز کنید. سپس «تلاش مجدد» را بزنید.`;
    case "desktop":
      return `روی آیکون کنار آدرس سایت در نوار آدرس کلیک کنید و دسترسی ${devicesLabel} را مجاز کنید. سپس «تلاش مجدد» را بزنید.`;
  }
};
