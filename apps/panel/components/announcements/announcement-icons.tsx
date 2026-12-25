import { createElement } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Bell,
  Check,
  Gift,
  Headset,
  IdCard,
  Info,
  Megaphone,
  Shield,
  TriangleAlert,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";

/**
 * Icons by `icon_key`, the keys the admin panel offers for an announcement.
 * Compared case-insensitively.
 */
export const ANNOUNCEMENT_ICONS = {
  INFO: Info,
  CHECK: Check,
  WARNING: TriangleAlert,
  ERROR: X,
  GIFT: Gift,
  BELL: Bell,
  SHIELD: Shield,
  WALLET: Wallet,
  DEPOSIT: ArrowDownToLine,
  WITHDRAW: ArrowUpFromLine,
  KYC: IdCard,
  SUPPORT: Headset,
} as const satisfies Record<string, LucideIcon>;

export type AnnouncementIconKey = keyof typeof ANNOUNCEMENT_ICONS;

/** No icon without a key; a key this build doesn't know gets the megaphone. */
export function getAnnouncementIcon(
  key: string | null | undefined
): LucideIcon | null {
  const normalized = key?.trim().toUpperCase();
  if (!normalized) return null;
  return Object.prototype.hasOwnProperty.call(ANNOUNCEMENT_ICONS, normalized)
    ? ANNOUNCEMENT_ICONS[normalized as AnnouncementIconKey]
    : Megaphone;
}

/** The icon for `iconKey`; see `getAnnouncementIcon`. */
export function AnnouncementIcon({
  iconKey,
  className,
}: {
  iconKey: string | null | undefined;
  className?: string;
}) {
  const icon = getAnnouncementIcon(iconKey);
  return icon ? createElement(icon, { "aria-hidden": true, className }) : null;
}
