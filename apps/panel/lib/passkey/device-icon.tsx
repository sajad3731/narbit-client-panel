import React from "react";
import { KeyRound, Laptop, Smartphone, Tablet } from "lucide-react";

type DeviceKind = "tablet" | "phone" | "computer" | "unknown";

/**
 * Guessed from the device name. Names come from `passkeyDeviceName()`
 * ("iPhone · Safari") unless the user typed their own, so anything
 * unrecognised falls back to the key.
 */
function deviceKind(deviceName: string | null | undefined): DeviceKind {
  const name = deviceName ?? "";
  if (/iPad|tablet/i.test(name)) return "tablet";
  if (/iPhone|Android|phone|mobile/i.test(name)) return "phone";
  if (/macOS|Windows|Linux|ChromeOS|laptop|\bPC\b/i.test(name)) {
    return "computer";
  }
  return "unknown";
}

interface PasskeyDeviceIconProps {
  deviceName: string | null | undefined;
  className?: string;
}

/** Row icon for a passkey. */
export function PasskeyDeviceIcon({
  deviceName,
  className,
}: PasskeyDeviceIconProps) {
  switch (deviceKind(deviceName)) {
    case "tablet":
      return <Tablet className={className} aria-hidden />;
    case "phone":
      return <Smartphone className={className} aria-hidden />;
    case "computer":
      return <Laptop className={className} aria-hidden />;
    case "unknown":
      return <KeyRound className={className} aria-hidden />;
  }
}
