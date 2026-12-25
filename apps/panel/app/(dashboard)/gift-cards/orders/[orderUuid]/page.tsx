"use client";

import React, { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { Button, cn, Skeleton, Spinner } from "@narbit/uikit";
import { CircleX, Eye, EyeOff, Gift, History } from "lucide-react";
import {
  getGiftCardRevealRetryAfter,
  isDeliveredGiftCardOrder,
  isGiftCardCannotCancelError,
  isGiftCardRevealLockedError,
  toGiftCardRegion,
  useCancelGiftCardOrder,
  useGiftCardOrder,
  useGiftCardOrderBrand,
  useRequestGiftCardRevealOtp,
  useRevealGiftCardCodes,
  type GiftCardOrderDetailDTO,
  type GiftCardOrderStatus,
  type RevealedGiftCardCodeDTO,
} from "@narbit/data/gift-card";
import { useQueryClient } from "@tanstack/react-query";
import { useProfileUser } from "@/components/profile";
import { ActionOtpSheet } from "@/components/otp/action-otp-sheet";
import { useActionOtp } from "@/components/otp/use-action-otp";
import { invalidateUserBalances } from "@/lib/api";
import { extractApiErrorMessage } from "@/lib/api/error-message";
import { formatCountdown, useCountdown } from "@/lib/hooks/use-countdown";
import { BackLink } from "../../_components/back-link";
import { DetailRows, type DetailRow } from "../../_components/detail-rows";
import { Notice } from "../../_components/notice";
import {
  OrderTimeline,
  type TimelineStep,
} from "../../_components/order-timeline";
import { ProductInfo, RedeemSteps } from "../../_components/product-info";
import {
  StatusHeader,
  type StatusHeaderTone,
} from "../../_components/status-header";
import {
  DISCOUNT_TEXT_CLASS,
  discountRowLabel,
  hasDiscountAmount,
} from "../../_lib/discount";
import {
  formatFaceValue,
  formatUsdtAmount,
  giftCardArtId,
  issuanceCostUsdt,
  redeemMarkdown,
} from "../../_lib/format";
import {
  giftCardOrderStatusLabel,
  giftCardOrderStatusTone,
  STATUS_TEXT_CLASS,
} from "../../_lib/order-status";
import { CancelOrderSheet } from "../_components/cancel-order-sheet";
import { MaskedCodes, RevealedCodes } from "../_components/revealed-codes";
import { formatOrderStamp } from "../_lib/date";

/** Used only when the server does not report the time left (spec §6). */
const REVEAL_LOCK_MAX_SECONDS = 15 * 60;

const usdt = (value: string | number) => `${formatUsdtAmount(value)} USDT`;

/** When the order last moved to `status`, if its history says. */
function enteredAt(
  order: GiftCardOrderDetailDTO,
  status: GiftCardOrderStatus
): string | undefined {
  return order.status_history
    ?.filter((change) => change.status_type === status)
    .at(-1)?.at;
}

const stamp = (iso: string | null | undefined) =>
  iso ? formatOrderStamp(iso) : undefined;

/** When a cancelled or rejected order was closed, with what to call that date. */
function closedAt(
  order: GiftCardOrderDetailDTO
): { label: string; at: string } | undefined {
  if (order.status_type === "CANCELED") {
    const at =
      order.canceled_at ?? enteredAt(order, "CANCELED") ?? order.completed_at;
    return at ? { label: "تاریخ لغو", at } : undefined;
  }
  if (order.status_type === "REJECTED") {
    const at =
      order.rejected_at ?? enteredAt(order, "REJECTED") ?? order.completed_at;
    return at ? { label: "تاریخ رد", at } : undefined;
  }
  return undefined;
}

/** Who cancelled, said to the buyer. `started`: it was already being worked on. */
function canceledByText(
  order: GiftCardOrderDetailDTO,
  started: boolean
): string {
  switch (order.canceled_by) {
    case "USER":
      return started ? "لغو توسط شما" : "لغو توسط شما پیش از شروع پردازش";
    case "ADMIN":
      return "لغو توسط پشتیبانی";
    case "SYSTEM":
      return "لغو خودکار توسط سیستم";
    default:
      return "سفارش پیش از تحویل لغو شد";
  }
}

/**
 * Payment → queue → processing → delivery, as far as the order has come. Each
 * step that has happened carries its time when the order's history has it.
 */
function timelineFor(order: GiftCardOrderDetailDTO): TimelineStep[] {
  const paid: TimelineStep = {
    title: "پرداخت انجام شد",
    description: "مبلغ از کیف پول تتر کسر شد",
    state: "done",
    time: stamp(order.created_at),
  };
  const queued: TimelineStep = {
    title: "در صف بررسی",
    description: "سفارش ثبت و بررسی شد",
    state: "done",
  };
  const startedAt = enteredAt(order, "IN_PROGRESS");
  // A closed order shows the processing step only when it got that far.
  const started: TimelineStep[] = startedAt
    ? [
        queued,
        {
          title: "پردازش آغاز شد",
          description: "سفارش به پشتیبانی سپرده شد",
          state: "done",
          time: stamp(startedAt),
        },
      ]
    : [];
  const refund: TimelineStep = {
    title: "بازگشت وجه",
    description: (
      <>
        <span dir="ltr" className="gc-latin">
          {usdt(order.refunded_usdt)}
        </span>{" "}
        به کیف پول تتر شما بازگشت
      </>
    ),
    state: "done",
  };
  switch (order.status_type) {
    case "PENDING":
      return [
        paid,
        {
          title: "در صف بررسی",
          description: "قابل لغو تا پیش از شروع پردازش",
          state: "current-amber",
        },
        {
          title: "در حال پردازش",
          description: "آماده‌سازی کد توسط پشتیبانی",
          state: "upcoming",
        },
        {
          title: "تحویل کد گیفت کارت",
          description: "کد در همین صفحه و «سفارش‌ها» نمایش داده می‌شود",
          state: "upcoming",
        },
      ];
    case "IN_PROGRESS":
      return [
        paid,
        queued,
        {
          title: "در حال پردازش",
          description: "آماده‌سازی کد توسط پشتیبانی",
          state: "current-sky",
          time: stamp(startedAt),
        },
        {
          title: "تحویل کد گیفت کارت",
          description: "کد در همین صفحه و «سفارش‌ها» نمایش داده می‌شود",
          state: "upcoming",
        },
      ];
    case "COMPLETED":
    case "PARTIALLY_COMPLETED": {
      const deliveredAt = stamp(
        enteredAt(order, order.status_type) ?? order.completed_at
      );
      return [
        paid,
        queued,
        {
          title: "پردازش شد",
          description: "کد توسط پشتیبانی آماده شد",
          state: "done",
          time: stamp(startedAt),
        },
        order.status_type === "COMPLETED"
          ? {
              title: "کد تحویل داده شد",
              description: "کد در همین صفحه و «سفارش‌ها» در دسترس است",
              state: "done",
              time: deliveredAt,
            }
          : {
              title: "بخشی از کدها تحویل شد",
              description: `${order.delivered_quantity.toLocaleString("fa-IR")} از ${order.quantity.toLocaleString("fa-IR")} کد آماده است؛ مبلغ باقی‌مانده بازگردانده شد`,
              state: "done",
              time: deliveredAt,
            },
      ];
    }
    case "CANCELED":
      return [
        paid,
        ...started,
        {
          title: "سفارش لغو شد",
          description: canceledByText(order, started.length > 0),
          state: "failed",
          time: stamp(closedAt(order)?.at),
        },
        refund,
      ];
    case "REJECTED":
      return [
        paid,
        ...started,
        {
          title: "سفارش رد شد",
          description: "پشتیبانی این سفارش را انجام نداد",
          state: "failed",
          time: stamp(closedAt(order)?.at),
        },
        refund,
      ];
  }
}

function OrderPageSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1072px] px-4 pt-4 lg:pt-8" aria-busy>
      <Skeleton className="mb-6 h-5 w-16" />
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="flex flex-col gap-6 lg:w-[520px] lg:shrink-0">
          <Skeleton className="aspect-[480/290] w-full rounded-3xl lg:max-w-[480px]" />
          <Skeleton className="hidden h-8 w-64 lg:block" />
        </div>
        <Skeleton className="h-[520px] rounded-2xl lg:flex-1" />
      </div>
    </div>
  );
}

/**
 * One order, from queue to delivered codes. Revealed codes live only in this
 * component's state, so leaving the page or changing order drops them.
 */
export default function GiftCardOrderPage() {
  const { orderUuid } = useParams<{ orderUuid: string }>();
  const queryClient = useQueryClient();
  const { userUuid, phoneNumber } = useProfileUser();

  const orderQ = useGiftCardOrder(userUuid, orderUuid);
  const order = orderQ.data;
  const brandQ = useGiftCardOrderBrand(userUuid, order);
  const cancel = useCancelGiftCardOrder(userUuid);
  const requestOtp = useRequestGiftCardRevealOtp(userUuid);
  const reveal = useRevealGiftCardCodes(userUuid);

  const [revealed, setRevealed] = useState<{
    codes: RevealedGiftCardCodeDTO[];
  } | null>(null);
  const hideCodes = useCallback(() => setRevealed(null), []);

  const [confirmCancel, setConfirmCancel] = useState(false);
  const [lock, setLock] = useState<{ message: string; exact: boolean } | null>(
    null
  );
  const lockCountdown = useCountdown();
  const isLocked = lock !== null && lockCountdown.remaining > 0;

  const nonceRef = useRef<string | null>(null);

  const startLock = (error: unknown) => {
    const retryAfter = getGiftCardRevealRetryAfter(error);
    lockCountdown.start(retryAfter ?? REVEAL_LOCK_MAX_SECONDS);
    setLock({
      message: extractApiErrorMessage(error, "نمایش کد موقتاً مسدود است."),
      exact: retryAfter !== null,
    });
  };

  const otp = useActionOtp(
    {
      isPending: requestOtp.isPending,
      mutateAsync: async () => {
        const result = await requestOtp.mutateAsync(orderUuid);
        nonceRef.current = result.nonce_code;
        return { expiresIn: result.expires_in };
      },
    },
    {
      onSendError: (err) => {
        if (!isGiftCardRevealLockedError(err)) return false;
        startLock(err);
        return true;
      },
    }
  );

  const handleReveal = async (code: string) => {
    if (!nonceRef.current) return;
    otp.setError(null);
    try {
      const result = await reveal.mutateAsync({
        orderUuid,
        nonce_code: nonceRef.current,
        otp_code: code,
      });
      // The mutation observer would otherwise keep the codes until unmount.
      reveal.reset();
      nonceRef.current = null;
      setRevealed({ codes: result.items });
      otp.close();
    } catch (err) {
      reveal.reset();
      if (isGiftCardRevealLockedError(err)) {
        otp.close();
        startLock(err);
        return;
      }
      otp.setError(extractApiErrorMessage(err, "نمایش کد ناموفق بود."));
    }
  };

  const handleCancel = async () => {
    try {
      await cancel.mutateAsync(orderUuid);
      void invalidateUserBalances(queryClient, userUuid);
      void orderQ.refetch();
    } catch (err) {
      // An admin just picked it up; `useCancelGiftCardOrder` refreshes lists.
      void orderQ.refetch();
      toast.error(
        extractApiErrorMessage(
          err,
          isGiftCardCannotCancelError(err)
            ? "این سفارش دیگر قابل لغو نیست."
            : "لغو سفارش ناموفق بود."
        )
      );
    } finally {
      setConfirmCancel(false);
    }
  };

  // A failed background poll keeps the order (and any revealed codes) on
  // screen; only a first load that fails has nothing to show.
  if (orderQ.isError && !order) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-16 text-center">
        <p className="text-sm font-bold text-foreground">این سفارش پیدا نشد.</p>
        <Button asChild variant="secondary">
          <Link href="/gift-cards/orders">تاریخچه سفارش‌ها</Link>
        </Button>
      </div>
    );
  }
  if (!order) return <OrderPageSkeleton />;

  const status = order.status_type;
  const delivered = isDeliveredGiftCardOrder(status);
  const region = toGiftCardRegion({
    country_code: order.country_code,
    currency_code: order.currency_code,
  });
  // The order's own copy of the brand, from when it was placed; today's brand
  // only stands in for orders older than that copy.
  const brand = brandQ.data;
  const brandNameFa = order.brand_name_fa ?? brand?.name_fa;
  const redeemInstructions = redeemMarkdown(
    order.redemption_instructions_fa ?? brand?.redemption_instructions_fa
  );
  const regionWarning = order.region_warning_fa ?? brand?.region_warning_fa;
  const closure = closedAt(order);
  const faceValue = formatFaceValue(order.face_value, order.currency_code);
  const cardLabel = `${order.brand_name} ${order.country_code} · ${faceValue}${order.quantity > 1 ? ` × ${order.quantity}` : ""}`;
  const codeCount = order.codes.length;
  const plural = codeCount > 1;
  const countFa = codeCount.toLocaleString("fa-IR");

  const header: {
    tone: StatusHeaderTone;
    title: string;
    text: React.ReactNode;
  } = (() => {
    switch (status) {
      case "PENDING":
        return {
          tone: "amber",
          title: "سفارش شما در صف بررسی است",
          text: "پرداخت با موفقیت انجام شد و سفارش شما در صف بررسی قرار گرفت. پس از تکمیل، کد گیفت کارت برای شما نمایش داده می‌شود.",
        };
      case "IN_PROGRESS":
        return {
          tone: "sky",
          title: "سفارش شما در حال پردازش است",
          text: "پشتیبانی در حال آماده‌سازی کد گیفت کارت شماست. کد پس از تکمیل در همین صفحه و بخش «سفارش‌ها» نمایش داده می‌شود.",
        };
      case "COMPLETED":
        return {
          tone: "green",
          title: "خرید با موفقیت انجام شد",
          text: revealed
            ? `${plural ? `${countFa} کد` : "کد"} گیفت کارت شما آماده است. ${plural ? "آن‌ها" : "آن"} را در حساب منطقه‌ی ${region.nameFa} وارد کنید.`
            : `${plural ? `${countFa} کد` : "کد"} گیفت کارت شما آماده است. برای مشاهده‌ی کامل ${plural ? "کدها" : "کد"}، روی «${plural ? "نمایش کدها" : "نمایش کد"}» بزنید و کد تایید را وارد کنید.`,
        };
      case "PARTIALLY_COMPLETED":
        return {
          tone: "green",
          title: "بخشی از سفارش تحویل شد",
          text: `${order.delivered_quantity.toLocaleString("fa-IR")} از ${order.quantity.toLocaleString("fa-IR")} کد آماده است و مبلغ باقی‌مانده به کیف پول تتر شما بازگردانده شد.`,
        };
      case "CANCELED":
        return {
          tone: "red",
          title: "سفارش لغو شد",
          text: (
            <>
              مبلغ{" "}
              <span dir="ltr" className="gc-latin">
                {usdt(order.refunded_usdt)}
              </span>{" "}
              به کیف پول تتر شما بازگردانده شد.
            </>
          ),
        };
      case "REJECTED":
        return {
          tone: "red",
          title: "سفارش رد شد",
          text:
            order.reject_reason ??
            "این سفارش انجام نشد و مبلغ آن به کیف پول تتر شما بازگردانده شد.",
        };
    }
  })();

  const closed = status === "CANCELED" || status === "REJECTED";
  const statusRow: DetailRow = {
    label: "وضعیت سفارش",
    value: giftCardOrderStatusLabel(order),
    valueClassName: STATUS_TEXT_CLASS[giftCardOrderStatusTone(status)],
  };
  const detailRows: DetailRow[] = [
    { label: "شماره سفارش", value: order.order_number, latin: true },
    {
      label: closure?.label ?? "تاریخ",
      value: formatOrderStamp(closure?.at ?? order.created_at),
      latin: true,
    },
    { label: "گیفت کارت", value: cardLabel, latin: true },
    ...(closed
      ? [
          {
            label: "مبلغ بازگشتی",
            value: `+${usdt(order.refunded_usdt)}`,
            latin: true,
            valueClassName: "text-[#22c55e]",
          },
          statusRow,
        ]
      : [
          {
            label: "هزینه صدور",
            value: usdt(issuanceCostUsdt(order.fee_usdt, order.tax_usdt)),
            latin: true,
          },
          // What the code took off, above the amount that was paid after it.
          ...(hasDiscountAmount(order.discount_usdt)
            ? [
                ...(order.discount_code
                  ? [
                      {
                        label: "کد تخفیف",
                        value: order.discount_code,
                        latin: true,
                      },
                    ]
                  : []),
                {
                  label: discountRowLabel({
                    rate: order.discount_rate,
                    target: order.discount_target_type,
                  }),
                  value: `−${usdt(order.discount_usdt ?? "0")}`,
                  latin: true,
                  valueClassName: DISCOUNT_TEXT_CLASS,
                },
              ]
            : []),
          { label: "مبلغ پرداختی", value: usdt(order.total_usdt), latin: true },
        ]),
    ...(!closed && !delivered ? [statusRow] : []),
  ];

  const cancelRows: DetailRow[] = [
    { label: "گیفت کارت", value: cardLabel, latin: true },
    { label: "شماره سفارش", value: order.order_number, latin: true },
    {
      label: "مبلغ بازگشتی به کیف پول",
      value: usdt(order.total_usdt),
      latin: true,
      valueClassName: "text-[15px] font-bold text-[#22c55e]",
    },
  ];

  // The same actions sit in the panel on desktop and in a pinned bar on mobile.
  const actions = (idSuffix: string, height: string) => {
    const history = (variant: "default" | "secondary") => (
      <Button asChild variant={variant} className={cn("w-full", height)}>
        <Link
          href="/gift-cards/orders"
          id={`gift-card-order-history${idSuffix}`}
          data-attr={`gift-card-order-history${idSuffix}`}
        >
          <History aria-hidden="true" />
          تاریخچه سفارش‌ها
        </Link>
      </Button>
    );
    const store = (variant: "default" | "secondary", label: string) => (
      <Button asChild variant={variant} className={cn("w-full", height)}>
        <Link
          href="/gift-cards"
          id={`gift-card-order-store${idSuffix}`}
          data-attr={`gift-card-order-store${idSuffix}`}
        >
          <Gift aria-hidden="true" />
          {label}
        </Link>
      </Button>
    );
    if (status === "PENDING") {
      return (
        <>
          {history("secondary")}
          <Button
            variant="outline"
            className={cn(
              "w-full border-destructive/50 text-destructive hover:bg-destructive/5 hover:text-destructive",
              height
            )}
            onClick={() => setConfirmCancel(true)}
            id={`gift-card-cancel-order${idSuffix}`}
            data-attr={`gift-card-cancel-order${idSuffix}`}
          >
            <CircleX aria-hidden="true" />
            لغو سفارش
          </Button>
        </>
      );
    }
    if (closed) {
      return (
        <>
          {store("default", "بازگشت به گیفت کارت‌ها")}
          {history("secondary")}
        </>
      );
    }
    return null;
  };
  // Delivered orders (completed or partially completed) carry no actions:
  // the codes are the point of the page, so nothing sticks over them.
  const hasPanelActions = status === "PENDING" || closed;
  const hasBarActions = hasPanelActions;

  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[1072px] px-4 pt-4 lg:pt-8 lg:pb-10",
        hasBarActions ? "pb-44" : "pb-6"
      )}
    >
      <BackLink href="/gift-cards/orders" id="gift-card-order-back" />

      {/* Mobile is one column in its own order: status, card, then the rest.
          Desktop puts the product on one side and the status panel on the
          other. */}
      <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="contents lg:flex lg:w-[520px] lg:shrink-0 lg:flex-col lg:gap-6">
          <ProductInfo
            className="order-2 lg:order-none"
            artId={giftCardArtId(order.brand_slug, order.brand_name)}
            brandName={order.brand_name}
            brandNameFa={brandNameFa}
            region={region}
            amount={faceValue}
            faceOnlyOnMobile
          />
          <RedeemSteps
            className={cn(
              "order-8 lg:order-none",
              !delivered && "hidden lg:block"
            )}
            instructions={redeemInstructions}
          />
        </div>

        <section
          aria-label="وضعیت سفارش"
          className="contents lg:flex lg:min-w-0 lg:flex-1 lg:flex-col lg:items-center lg:gap-6 lg:rounded-2xl lg:bg-background lg:px-6 lg:pt-8 lg:pb-6"
        >
          <StatusHeader
            tone={header.tone}
            title={header.title}
            className="order-1 lg:order-none"
          >
            {header.text}
          </StatusHeader>

          {delivered && codeCount > 0 && (
            <div className="order-3 flex w-full flex-col gap-4 lg:order-none">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-primary">
                  {plural ? "کدهای گیفت کارت" : "کد گیفت کارت"}
                </h3>
                <span className="rounded-full bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground">
                  {countFa} کد
                </span>
              </div>
              {revealed ? (
                <RevealedCodes codes={revealed.codes} />
              ) : (
                <MaskedCodes codes={order.codes} />
              )}
              {revealed ? (
                <Button
                  className="h-10 w-full gap-2 lg:h-14"
                  onClick={hideCodes}
                  id="gift-card-hide-codes"
                  data-attr="gift-card-hide-codes"
                >
                  <EyeOff className="size-4" />
                  {plural ? "پنهان کردن کدها" : "پنهان کردن کد"}
                </Button>
              ) : (
                <Button
                  className="h-10 w-full gap-2 lg:h-14"
                  onClick={() => void otp.request()}
                  disabled={otp.isSending || isLocked}
                  id="gift-card-reveal-codes"
                  data-attr="gift-card-reveal-codes"
                >
                  {otp.isSending ? (
                    <Spinner className="size-4" />
                  ) : (
                    <>
                      <Eye className="size-4" />
                      {plural ? "نمایش کدها" : "نمایش کد"}
                    </>
                  )}
                </Button>
              )}
              {isLocked && lock && (
                <p
                  role="alert"
                  className="text-center text-xs leading-5 text-destructive"
                >
                  {lock.message}{" "}
                  <span dir="ltr" className="gc-latin">
                    ({lock.exact ? "" : "حداکثر "}
                    {formatCountdown(lockCountdown.remaining)})
                  </span>
                </p>
              )}
              {otp.error && !otp.open && (
                <p
                  role="alert"
                  className="text-center text-xs text-destructive"
                >
                  {otp.error}
                </p>
              )}
            </div>
          )}

          <div className="order-4 w-full lg:order-none">
            <OrderTimeline steps={timelineFor(order)} />
          </div>

          <div className="order-5 flex w-full flex-col gap-2 lg:order-none">
            <h3 className="text-sm font-bold text-primary">جزئیات سفارش</h3>
            <DetailRows
              rows={detailRows}
              className="rounded-2xl bg-primary-foreground p-4 lg:gap-4 lg:rounded-xl lg:border lg:border-muted lg:text-sm"
            />
          </div>

          {status === "PENDING" && (
            <Notice
              tone="amber"
              role="status"
              title="قابل لغو تا پیش از پردازش"
              className="order-6 lg:order-none"
            >
              تا وقتی سفارش در صف است می‌توانید آن را لغو کنید؛ مبلغ پرداختی به
              کیف پول تتر شما بازمی‌گردد.
            </Notice>
          )}
          {status === "IN_PROGRESS" && (
            <Notice
              tone="blue"
              title="امکان لغو وجود ندارد"
              className="order-6 lg:order-none"
            >
              سفارش وارد مرحله‌ی پردازش شده و دیگر قابل لغو نیست.
            </Notice>
          )}
          {delivered && (
            <Notice
              tone="blue"
              title="کد را محرمانه نگه دارید"
              className="order-6 lg:order-none"
            >
              این کد در بخش «سفارش‌ها» هم ذخیره شده است. آن را با کسی به اشتراک
              نگذارید.
            </Notice>
          )}
          {regionWarning && delivered && (
            <Notice
              tone="amber"
              role="status"
              title={`حساب منطقه‌ی ${region.nameFa}`}
              className="order-7 lg:order-none"
            >
              {regionWarning}
            </Notice>
          )}

          {hasPanelActions && (
            <div className="hidden w-full flex-col gap-4 lg:flex">
              {actions("", "h-14")}
            </div>
          )}
        </section>
      </div>

      {hasBarActions && (
        <div className="fixed inset-x-0 bottom-0 z-20 flex flex-col gap-4 border-t border-muted bg-background px-4 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] lg:hidden">
          {actions("-mobile", "h-10")}
        </div>
      )}

      <CancelOrderSheet
        open={confirmCancel}
        onOpenChange={setConfirmCancel}
        onConfirm={() => void handleCancel()}
        isPending={cancel.isPending}
        rows={cancelRows}
      />

      <ActionOtpSheet
        open={otp.open}
        onOpenChange={(o) => !o && otp.close()}
        title="مشاهده کد گیفت کارت"
        confirmLabel={plural ? "نمایش کدها" : "نمایش کد"}
        phoneNumber={phoneNumber}
        expiresAt={otp.expiresAt}
        onConfirm={(code) => void handleReveal(code)}
        onResend={() => void otp.request()}
        isSubmitting={reveal.isPending}
        error={otp.error}
        idPrefix="gift-card-reveal"
      />
    </div>
  );
}
