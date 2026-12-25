import type {
  GiftCardOrderDTO,
  GiftCardOrderStatus,
} from "@narbit/data/gift-card";

export type GiftCardStatusTone = "amber" | "sky" | "green" | "red";

const STATUS: Record<
  GiftCardOrderStatus,
  { label: string; tone: GiftCardStatusTone }
> = {
  PENDING: { label: "در صف بررسی", tone: "amber" },
  IN_PROGRESS: { label: "در حال پردازش", tone: "sky" },
  COMPLETED: { label: "موفق", tone: "green" },
  PARTIALLY_COMPLETED: { label: "تحویل بخشی از سفارش", tone: "amber" },
  REJECTED: { label: "رد شده", tone: "red" },
  CANCELED: { label: "لغو شده", tone: "red" },
};

export function giftCardOrderStatusTone(
  status: GiftCardOrderStatus
): GiftCardStatusTone {
  return STATUS[status].tone;
}

export function giftCardOrderStatusLabel(
  order: Pick<
    GiftCardOrderDTO,
    "status_type" | "delivered_quantity" | "quantity"
  >
): string {
  if (order.status_type === "PARTIALLY_COMPLETED") {
    const delivered = order.delivered_quantity.toLocaleString("fa-IR");
    const quantity = order.quantity.toLocaleString("fa-IR");
    return `${delivered} از ${quantity} تحویل شد`;
  }
  return STATUS[order.status_type].label;
}

/** Text colour for a status wherever it is printed without a badge. */
export const STATUS_TEXT_CLASS: Record<GiftCardStatusTone, string> = {
  amber: "text-[#f59e0b]",
  sky: "text-[#0ea5e9]",
  green: "text-[#16a34a]",
  red: "text-[#ef4444]",
};

export const STATUS_BADGE_CLASS: Record<GiftCardStatusTone, string> = {
  amber: "bg-[rgba(245,158,11,0.12)] text-[#f59e0b]",
  sky: "bg-[rgba(14,165,233,0.12)] text-[#0ea5e9]",
  green: "bg-[rgba(34,197,94,0.12)] text-[#16a34a]",
  red: "bg-[rgba(239,68,68,0.12)] text-[#ef4444]",
};
