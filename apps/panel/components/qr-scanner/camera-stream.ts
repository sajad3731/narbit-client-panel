/**
 * Opens exactly one camera for the QR scanner: the main back lens on mobile,
 * the front/user camera on desktop. Never falls back to the other side — when
 * the required camera can't be found it throws `NotFoundError`, which the hook
 * already maps to the `unsupported` state.
 */

type Facing = "environment" | "user";

/** Zoom is not in lib.dom's capability types yet; declare only what we touch. */
interface ZoomCapabilities {
  zoom?: { min?: number };
}

const RESOLUTION = {
  width: { ideal: 1280 },
  height: { ideal: 1280 },
} as const;

const BACK_LABEL = /back|rear|environment/i;
const FRONT_LABEL = /front|user|facetime/i;
/** Secondary back lenses (and multi-lens virtual cameras that switch to them). */
const AUX_LENS_LABEL = /ultra|wide|tele|macro|depth|dual|triple/i;

function stopTracks(stream: MediaStream) {
  stream.getTracks().forEach((track) => track.stop());
}

function notFound(): DOMException {
  return new DOMException("Required camera not available", "NotFoundError");
}

/** False only when the browser positively reports the other side. */
function hasFacing(stream: MediaStream, facing: Facing): boolean {
  const [track] = stream.getVideoTracks();
  const reported = track?.getSettings().facingMode;
  return !reported || reported === facing;
}

async function listVideoInputs(): Promise<MediaDeviceInfo[]> {
  const devices = await navigator.mediaDevices
    .enumerateDevices()
    .catch(() => [] as MediaDeviceInfo[]);
  return devices.filter((device) => device.kind === "videoinput");
}

function pickDevice(
  inputs: MediaDeviceInfo[],
  isMobile: boolean
): MediaDeviceInfo | undefined {
  if (isMobile) {
    const backs = inputs.filter((device) => BACK_LABEL.test(device.label));
    return (
      backs.find((device) => !AUX_LENS_LABEL.test(device.label)) ?? backs[0]
    );
  }
  return (
    inputs.find((device) => FRONT_LABEL.test(device.label)) ??
    inputs.find((device) => !BACK_LABEL.test(device.label)) ??
    inputs[0]
  );
}

/**
 * Fallback when `facingMode: exact` is rejected (most desktop webcams don't
 * report a facing mode) or opened the wrong side: pick the device by label.
 */
async function openByLabel(
  facing: Facing,
  isMobile: boolean
): Promise<MediaStream> {
  let inputs = await listVideoInputs();
  // Labels are empty until permission is granted; a throwaway generic stream
  // grants it without us keeping whatever camera it happened to open.
  if (inputs.every((device) => !device.label)) {
    stopTracks(await navigator.mediaDevices.getUserMedia({ video: true }));
    inputs = await listVideoInputs();
  }

  const device = pickDevice(inputs, isMobile);
  if (!device?.deviceId) throw notFound();

  const stream = await navigator.mediaDevices.getUserMedia({
    video: { ...RESOLUTION, deviceId: { exact: device.deviceId } },
  });
  if (!hasFacing(stream, facing)) {
    stopTracks(stream);
    throw notFound();
  }
  return stream;
}

/** Reset any default zoom so the main lens shows its natural field of view. */
async function resetZoom(stream: MediaStream) {
  const [track] = stream.getVideoTracks();
  const min = (track?.getCapabilities?.() as ZoomCapabilities | undefined)?.zoom
    ?.min;
  if (track == null || min == null) return;
  await track
    .applyConstraints({ advanced: [{ zoom: min } as MediaTrackConstraintSet] })
    .catch(() => {
      // Zoom is best-effort; the stream is still usable as-is.
    });
}

export async function openScannerStream(
  isMobile: boolean
): Promise<MediaStream> {
  const facing: Facing = isMobile ? "environment" : "user";

  let stream: MediaStream | null = null;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { ...RESOLUTION, facingMode: { exact: facing } },
    });
  } catch (error) {
    if ((error as DOMException)?.name !== "OverconstrainedError") throw error;
  }

  if (stream && !hasFacing(stream, facing)) {
    stopTracks(stream);
    stream = null;
  }
  stream ??= await openByLabel(facing, isMobile);

  if (isMobile) await resetZoom(stream);
  return stream;
}
