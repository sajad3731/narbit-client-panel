import type { NotificationOutputDTOV1 } from "@narbit/data";

const ORDERS_PATH = "/gift-cards/orders";
const GIFT_CARD_TYPE_PREFIX = "GIFT_CARD_ORDER_";

/**
 * Same-origin path of an order (or the orders list), or null for anything
 * else. The backend's older `?order=<uuid>` form resolves to the order's own
 * page, `/gift-cards/orders/<uuid>`.
 */
function ordersPathFrom(link: string | null | undefined): string | null {
  if (!link) return null;
  try {
    const base = window.location.origin;
    const url = new URL(link, base);
    if (url.origin !== base) return null;
    if (url.pathname === ORDERS_PATH) {
      const order = url.searchParams.get("order");
      return order
        ? `${ORDERS_PATH}/${encodeURIComponent(order)}`
        : ORDERS_PATH;
    }
    return url.pathname.startsWith(`${ORDERS_PATH}/`) ? url.pathname : null;
  } catch {
    return null;
  }
}

/**
 * Where tapping a gift card notification goes: the order named by
 * `navigation_link`, or the orders list when the link is missing or unusable.
 */
export function giftCardNotificationHref(
  notification: Pick<
    NotificationOutputDTOV1,
    "navigation_link" | "notification_type"
  >
): string | null {
  const href = ordersPathFrom(notification.navigation_link);
  if (href) return href;
  return String(notification.notification_type).startsWith(
    GIFT_CARD_TYPE_PREFIX
  )
    ? ORDERS_PATH
    : null;
}
