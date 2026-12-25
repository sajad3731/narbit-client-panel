"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, cn, GiftCardVisual, Skeleton, Spinner } from "@narbit/uikit";
import { ChevronLeft, Gift } from "lucide-react";
import {
  toGiftCardRegion,
  useGiftCardOrders,
  type GiftCardOrderDTO,
} from "@narbit/data/gift-card";
import { useProfileUser } from "@/components/profile";
import { BackLink } from "../_components/back-link";
import { FlagCircle } from "../_components/flag-circle";
import { formatFaceValue, giftCardArtId } from "../_lib/format";
import {
  giftCardOrderStatusLabel,
  giftCardOrderStatusTone,
  STATUS_BADGE_CLASS,
} from "../_lib/order-status";
import { formatOrderDate } from "./_lib/date";

const PAGE_SIZE = 20;
/** The list endpoint caps `page_size`. */
const MAX_PAGE_SIZE = 100;

function OrderRow({ order }: { order: GiftCardOrderDTO }) {
  const region = toGiftCardRegion({
    country_code: order.country_code,
    currency_code: order.currency_code,
  });
  return (
    <Link
      href={`/gift-cards/orders/${order.gift_card_order_uuid}`}
      id={`gift-card-order-${order.gift_card_order_uuid}`}
      data-attr="gift-card-order-row"
      className="flex w-full items-center justify-between gap-3 rounded-xl py-4 transition-colors outline-none hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="flex min-w-0 items-center gap-2 lg:gap-6">
        <GiftCardVisual
          brandId={giftCardArtId(order.brand_slug, order.brand_name)}
          brandName={order.brand_name}
          size="sm"
          className="lg:size-[88px] lg:max-h-[88px] lg:max-w-[88px]"
        />
        <span className="flex min-w-0 flex-col gap-1 lg:gap-2">
          <span className="flex flex-col gap-1 lg:flex-row lg:items-center lg:gap-4">
            <span
              dir="ltr"
              className="gc-latin truncate text-right text-[13px] font-medium text-primary lg:text-sm lg:font-bold"
            >
              {order.brand_name}
            </span>
            <span
              aria-hidden
              className="hidden text-lg leading-none text-muted-foreground lg:inline"
            >
              ·
            </span>
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground lg:text-xs lg:font-medium lg:text-primary">
              <FlagCircle
                code={region.code}
                fallback={region.flag}
                size={14}
                className="lg:hidden"
              />
              <FlagCircle
                code={region.code}
                fallback={region.flag}
                size={20}
                className="hidden lg:inline-flex"
              />
              {region.nameFa}
            </span>
          </span>
          <span className="text-[11px] text-muted-foreground lg:text-sm">
            {formatOrderDate(order.created_at)}
          </span>
        </span>
      </span>

      <span className="flex shrink-0 items-center gap-2 lg:gap-4">
        <span className="flex flex-col items-end gap-1 lg:flex-row-reverse lg:items-start lg:gap-4">
          <span
            dir="ltr"
            className="gc-latin text-sm font-bold text-primary lg:text-xl"
          >
            {formatFaceValue(order.face_value, order.currency_code)}
            {order.quantity > 1 ? ` × ${order.quantity}` : ""}
          </span>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[10px] font-medium whitespace-nowrap lg:px-2.5 lg:text-xs lg:leading-4",
              STATUS_BADGE_CLASS[giftCardOrderStatusTone(order.status_type)]
            )}
          >
            {giftCardOrderStatusLabel(order)}
          </span>
        </span>
        <ChevronLeft className="size-4 text-primary lg:size-6" />
      </span>
    </Link>
  );
}

export default function GiftCardOrdersPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { userUuid } = useProfileUser();
  const [pages, setPages] = useState(1);
  const pageSize = Math.min(PAGE_SIZE * pages, MAX_PAGE_SIZE);
  const ordersQ = useGiftCardOrders(userUuid, {
    page: 1,
    page_size: pageSize,
  });

  // Links from before orders had a page of their own (`?order=<uuid>`,
  // notifications included) still land on the order.
  const legacyOrder = searchParams.get("order");
  useEffect(() => {
    if (legacyOrder) {
      router.replace(`/gift-cards/orders/${encodeURIComponent(legacyOrder)}`);
    }
  }, [legacyOrder, router]);

  const orders = ordersQ.data?.items;
  const total = ordersQ.data?.total_count;
  const hasMore =
    pageSize < MAX_PAGE_SIZE &&
    !!ordersQ.data &&
    ordersQ.data.total_count > ordersQ.data.items.length;

  if (legacyOrder) {
    return (
      <div className="flex min-h-[50dvh] items-center justify-center" aria-busy>
        <Spinner className="size-6" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1072px] px-4 pt-4 pb-6 lg:pt-8 lg:pb-10">
      <BackLink href="/gift-cards" id="gift-card-orders-back" />

      <div className="mt-6 flex flex-col gap-6 lg:gap-2 lg:rounded-3xl lg:bg-background lg:px-8 lg:pt-8 lg:pb-6">
        <div className="flex items-center justify-between lg:pb-4">
          <h1 className="text-xl font-bold text-primary lg:text-[28px]">
            سفارش‌های من
          </h1>
          {total !== undefined && total > 0 && (
            <span className="text-xs text-muted-foreground lg:text-sm">
              {total.toLocaleString("fa-IR")} سفارش
            </span>
          )}
        </div>

        {ordersQ.isLoading && !orders ? (
          <div className="flex flex-col" aria-busy>
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="flex items-center gap-3 py-4 lg:gap-6">
                <Skeleton className="size-11 rounded-[9px] lg:size-[88px] lg:rounded-[18px]" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-5 w-16" />
              </div>
            ))}
          </div>
        ) : !orders?.length ? (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-muted">
              <Gift
                className="size-7 text-muted-foreground"
                strokeWidth={1.25}
              />
            </span>
            <p className="text-sm font-bold text-foreground">
              هنوز گیفت کارتی نخریده‌اید
            </p>
            <p className="text-xs text-muted-foreground">
              سفارش‌ها و کدهای خریداری‌شده اینجا نگه داشته می‌شوند.
            </p>
            <Button asChild className="mt-2">
              <Link
                href="/gift-cards"
                id="gift-card-orders-empty-cta"
                data-attr="gift-card-orders-empty-cta"
              >
                خرید گیفت کارت
              </Link>
            </Button>
          </div>
        ) : (
          <ul className="flex flex-col divide-y divide-muted lg:gap-2 lg:divide-y-0">
            {orders.map((o, i) => (
              <React.Fragment key={o.gift_card_order_uuid}>
                {i > 0 && (
                  <li
                    aria-hidden
                    className="hidden h-px w-full bg-muted lg:block"
                  />
                )}
                <li>
                  <OrderRow order={o} />
                </li>
              </React.Fragment>
            ))}
          </ul>
        )}

        {hasMore && (
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => setPages((p) => p + 1)}
            disabled={ordersQ.isFetching}
            id="gift-card-orders-load-more"
            data-attr="gift-card-orders-load-more"
          >
            {ordersQ.isFetching ? (
              <Spinner className="size-4" />
            ) : (
              "نمایش بیشتر"
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
