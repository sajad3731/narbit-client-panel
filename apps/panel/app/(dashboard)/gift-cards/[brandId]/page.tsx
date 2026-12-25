"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { Button, cn, Skeleton } from "@narbit/uikit";
import { decimalize } from "@narbit/utils";
import {
  isGiftCardDiscountCodeError,
  isGiftCardOrderBlockedError,
  normalizeGiftCardDiscountCode,
  quoteGiftCardOrder,
  useApplyGiftCardDiscountCode,
  useCreateGiftCardOrder,
  useGiftCardBrand,
  useGiftCardOrderQuote,
  useGiftCardRegions,
  useRequestGiftCardOrderOtp,
  type GiftCardOrderIntentDTO,
  type GiftCardOrderQuoteDTO,
} from "@narbit/data/gift-card";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronLeft } from "lucide-react";
import { useProfileUser } from "@/components/profile";
import { useOfflineGate } from "@/components/offline-gate";
import { ActionOtpSheet } from "@/components/otp/action-otp-sheet";
import { useActionOtp } from "@/components/otp/use-action-otp";
import { useFeature } from "@/lib/features";
import { isKycLevelOneOrAbove } from "@/lib/kyc/feature-eligibility";
import { extractApiErrorMessage } from "@/lib/api/error-message";
import { invalidateUserBalances } from "@/lib/api";
import { useUsdtAvailable } from "@/lib/wallet/use-usdt-available";
import { useBalanceVisibility } from "@/lib/balance-visibility";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { BackLink } from "../_components/back-link";
import { ConfirmPurchaseSheet } from "../_components/confirm-purchase-sheet";
import { DenominationPicker } from "../_components/denomination-picker";
import type { DetailRow } from "../_components/detail-rows";
import { DiscountCode } from "../_components/discount-code";
import { Notice } from "../_components/notice";
import { ProductInfo, RedeemSteps } from "../_components/product-info";
import { QuantityStepper } from "../_components/quantity-stepper";
import {
  RegionSelect,
  type RegionAmountRange,
} from "../_components/region-select";
import {
  formatFaceValue,
  issuanceCostUsdt,
  formatUsdtAmount,
  redeemMarkdown,
} from "../_lib/format";
import {
  DISCOUNT_TEXT_CLASS,
  discountRowLabel,
  discountTermsText,
  hasDiscountAmount,
} from "../_lib/discount";
import { rememberGiftCardRegion } from "../_lib/region";

const LEVEL1_VERIFICATION_PATH = "/verification/level1/onboarding";

const BUY_BUTTON_CLASS =
  "h-10 w-full touch-manipulation transition-[color,background-color,transform] duration-150 motion-safe:active:scale-[0.99] motion-reduce:transition-none lg:h-14";

function BrandPageSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1072px] px-4 pt-4 lg:pt-8" aria-busy>
      <Skeleton className="mb-6 h-5 w-16" />
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="flex flex-col gap-6 lg:w-[520px] lg:shrink-0">
          <Skeleton className="aspect-[480/290] w-full rounded-3xl lg:max-w-[480px]" />
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-16 w-full" />
        </div>
        <Skeleton className="h-[520px] rounded-2xl lg:flex-1" />
      </div>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  className,
  valueClassName,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  className?: string;
  valueClassName?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-4", className)}>
      <dt className="text-muted-foreground">{label}</dt>
      <dd
        dir="ltr"
        className={cn("gc-latin font-medium text-primary", valueClassName)}
      >
        {value}
      </dd>
    </div>
  );
}

/** The amount to pay, next to the crossed-out price a discount replaced. */
function TotalValue({
  total,
  original,
  pending,
  className,
  originalClassName,
  skeletonClassName,
}: {
  /** Formatted total, e.g. `25.75 USDT`. */
  total: string;
  /** Formatted price before the discount; omitted when there is none. */
  original?: string;
  /** A discount code is still being priced: no number is right yet. */
  pending: boolean;
  className?: string;
  originalClassName?: string;
  skeletonClassName?: string;
}) {
  if (pending) {
    return (
      <Skeleton className={skeletonClassName}>
        <span className="sr-only">در حال محاسبه‌ی مبلغ…</span>
      </Skeleton>
    );
  }
  return (
    // Left to right the amount comes first, so it stays on the column's edge;
    // read right to left, the old price still comes before the new one.
    <span dir="ltr" className={cn("flex items-baseline gap-2", className)}>
      {/* Re-keyed on every new amount so the change is seen, not just there. */}
      <span
        key={total}
        className="gc-latin motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1"
      >
        {total}
      </span>
      {original && (
        <s
          className={cn(
            "gc-latin font-medium text-muted-foreground",
            originalClassName
          )}
        >
          <span className="sr-only">قیمت پیش از تخفیف: </span>
          {original}
        </s>
      )}
    </span>
  );
}

/** How long a selection has to stand still before the server prices it. */
const QUOTE_DEBOUNCE_MS = 400;

export default function GiftCardBrandPage() {
  const params = useParams<{ brandId: string }>();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const offline = useOfflineGate();
  const isBalanceVisible = useBalanceVisibility((s) => s.isBalanceVisible);
  const { userUuid, phoneNumber, apiUser, kycLevel, kycCta } = useProfileUser();
  const buyFeature = useFeature("GIFT_CARD_BUY");

  const requestedRegion = searchParams.get("region");
  const brandQ = useGiftCardBrand(
    userUuid,
    params.brandId,
    requestedRegion ?? undefined
  );
  // A brand not sold in the requested region falls back to its first region,
  // with a notice — never a dead end.
  const fallbackBrandQ = useGiftCardBrand(
    userUuid,
    brandQ.isError && requestedRegion ? params.brandId : null
  );
  const regionsQ = useGiftCardRegions(userUuid);
  const funding = useUsdtAvailable(userUuid);
  const requestOtp = useRequestGiftCardOrderOtp(userUuid);
  const createOrder = useCreateGiftCardOrder(userUuid);
  const applyDiscount = useApplyGiftCardDiscountCode(userUuid);

  const brand = brandQ.data ?? fallbackBrandQ.data;
  // Everything the API returned is orderable; a selection admins have just
  // removed falls back to what is left.
  const denominations = brand?.denominations ?? [];
  const [selection, setSelection] = useState("");
  const denomination =
    denominations.find((d) => d.gift_card_denomination_uuid === selection) ??
    denominations[1] ??
    denominations[0];

  const [quantityInput, setQuantity] = useState(1);
  const maxQuantity = denomination?.max_quantity_per_order ?? 1;
  const quantity = Math.min(quantityInput, maxQuantity);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [intent, setIntent] = useState<GiftCardOrderIntentDTO | null>(null);

  const denominationUuid = denomination?.gift_card_denomination_uuid;
  const quoteInput = useMemo(
    () =>
      denominationUuid
        ? { gift_card_denomination_uuid: denominationUuid, quantity }
        : null,
    [denominationUuid, quantity]
  );

  // Tapping through quantities must not send a quote per tap (the endpoint is
  // rate limited): the server prices a selection once it has stood still. The
  // first selection has nothing to wait for.
  const settledInput = useDebounce(quoteInput, QUOTE_DEBOUNCE_MS) ?? quoteInput;
  const settling = settledInput !== quoteInput;

  // The code stays attached while the buyer changes amount or quantity; each
  // selection is priced with it again, and one it does not fit is priced
  // without it.
  const [discountCode, setDiscountCode] = useState<string | null>(null);
  const discountInput = useMemo(
    () =>
      settledInput && discountCode
        ? { ...settledInput, discount_code: discountCode }
        : null,
    [settledInput, discountCode]
  );
  const discountQuoteQ = useGiftCardOrderQuote(userUuid, discountInput);
  // An error belongs to the selection it was raised for, not the one on its way.
  const discountFailed = !settling && !!discountInput && discountQuoteQ.isError;
  const quoteQ = useGiftCardOrderQuote(userUuid, settledInput, {
    enabled: !discountCode || discountQuoteQ.isError,
  });

  // A quote counts only for the selection on screen: while the next one is
  // priced the query still holds the previous answer.
  const forSelection = (q: {
    data: GiftCardOrderQuoteDTO | undefined;
    isPlaceholderData: boolean;
  }) =>
    !q.isPlaceholderData &&
    q.data?.gift_card_denomination_uuid === denominationUuid &&
    q.data?.quantity === quantity
      ? q.data
      : undefined;
  const discountQuote =
    discountInput && !discountFailed ? forSelection(discountQuoteQ) : undefined;
  const plainQuote = forSelection(quoteQ);
  // Waiting for the selection to settle counts as pricing: the discount and
  // the total show as loading from the first tap, not only once the call is out.
  const discountPricing =
    !!discountCode && !!quoteInput && !discountFailed && !discountQuote;
  // A code the server takes but that saves nothing here is left off the order,
  // so it is not spent for nothing.
  const discountActive =
    !!discountQuote && hasDiscountAmount(discountQuote.discount_usdt);
  const quote = discountCode ? (discountQuote ?? plainQuote) : plainQuote;

  // The server's price when it has answered for this exact selection; the
  // client estimate until then, so the summary never blanks while typing.
  const price = useMemo(() => {
    if (!brand || !denomination) return undefined;
    if (quote) {
      return {
        unitUsdt: quote.unit_price_usdt,
        subtotalUsdt: quote.subtotal_usdt,
        feeRate: quote.fee_rate,
        feeUsdt: quote.fee_usdt,
        taxRate: quote.tax_rate,
        taxUsdt: quote.tax_usdt,
        discountUsdt: quote.discount_usdt ?? "0",
        totalUsdt: quote.total_usdt,
      };
    }
    const estimate = quoteGiftCardOrder(
      denomination.price_usdt,
      brand.fee_rate,
      quantity,
      brand.tax_rate
    );
    return {
      unitUsdt: denomination.price_usdt,
      subtotalUsdt: estimate.subtotalUsdt,
      feeRate: brand.fee_rate,
      feeUsdt: estimate.feeUsdt,
      taxRate: brand.tax_rate,
      taxUsdt: estimate.taxUsdt,
      discountUsdt: "0",
      totalUsdt: estimate.totalUsdt,
    };
  }, [brand, denomination, quantity, quote]);

  const refreshProduct = () => {
    setIntent(null);
    setConfirmOpen(false);
    void invalidateUserBalances(queryClient, userUuid);
    void quoteQ.refetch();
    if (discountInput) void discountQuoteQ.refetch();
    return brandQ.refetch();
  };

  const applyDiscountCode = async (input: string) => {
    const code = normalizeGiftCardDiscountCode(input);
    if (!code || !quoteInput) return false;
    try {
      await applyDiscount.mutateAsync({ ...quoteInput, discount_code: code });
      setDiscountCode(code);
      return true;
    } catch {
      // Shown under the field from `applyDiscount.error`.
      return false;
    }
  };

  const removeDiscountCode = () => {
    setDiscountCode(null);
    applyDiscount.reset();
  };

  const otp = useActionOtp(
    {
      isPending: requestOtp.isPending,
      mutateAsync: async () => {
        const result = await requestOtp.mutateAsync({
          gift_card_denomination_uuid: denominationUuid ?? "",
          quantity,
          ...(discountActive && discountCode
            ? { discount_code: discountCode }
            : {}),
        });
        setIntent(result);
        setConfirmOpen(false);
        return { expiresIn: result.expires_in };
      },
    },
    {
      // Refused while pricing: back to the product page, with the sheets
      // closed and the message under the button.
      onSendError: (err) => {
        if (isGiftCardDiscountCodeError(err)) {
          // The code ran out between the quote and the purchase: price the
          // order again so the summary shows what it now costs.
          setConfirmOpen(false);
          void discountQuoteQ.refetch();
          return true;
        }
        if (!isGiftCardOrderBlockedError(err)) return false;
        void refreshProduct();
        return true;
      },
    }
  );

  const region =
    regionsQ.data?.find((r) => r.code === brand?.country_code) ?? undefined;
  const regionMismatch =
    !!brand && !!requestedRegion && brand.country_code !== requestedRegion;
  const requestedRegionInfo = regionsQ.data?.find(
    (r) => r.code === requestedRegion
  );
  const allowedRegions = useMemo(
    () =>
      brand
        ? [
            brand.country_code,
            ...brand.other_countries.map((c) => c.country_code),
          ]
        : [],
    [brand]
  );

  // What the brand sells in each of its countries, for the region picker.
  const regionRanges = useMemo(() => {
    const ranges: Record<string, RegionAmountRange> = {};
    if (!brand) return ranges;
    for (const c of brand.other_countries) {
      ranges[c.country_code] = {
        min: c.min_face_value,
        max: c.max_face_value,
        currency: c.currency_code,
      };
    }
    if (brand.min_face_value && brand.max_face_value) {
      ranges[brand.country_code] = {
        min: brand.min_face_value,
        max: brand.max_face_value,
        currency: brand.currency_code,
      };
    }
    return ranges;
  }, [brand]);

  // The balance reads 0 until the ledger answers: not "insufficient" yet.
  // Nor while a discount code is being priced: the total is about to drop.
  const shortfall =
    price && !funding.isLoading && !discountPricing
      ? decimalize(price.totalUsdt).sub(funding.availableUsdt)
      : undefined;
  const insufficient = !!shortfall && shortfall.gt(0);

  const buyDisabled = buyFeature.state.displayType !== "VISIBLE";
  // Browsing is open to everyone; ordering needs KYC level ONE. The level
  // reads BASIC until the user loads, so only a real answer counts.
  const needsKyc = !!apiUser && !isKycLevelOneOrAbove(kycLevel) && !buyDisabled;
  const kycHref = kycCta?.href ?? LEVEL1_VERIFICATION_PATH;
  const canBuy =
    !!price &&
    !discountPricing &&
    !insufficient &&
    !buyDisabled &&
    !offline.isOffline;

  const handleConfirm = async (code: string) => {
    if (!intent) return;
    otp.setError(null);
    try {
      const result = await createOrder.mutateAsync({
        order_intent: intent.order_intent,
        otp_code: code,
      });
      void invalidateUserBalances(queryClient, userUuid);
      setIntent(null);
      otp.close();
      router.replace(`/gift-cards/orders/${result.gift_card_order_uuid}`);
    } catch (err) {
      const message = extractApiErrorMessage(err, "ثبت سفارش ناموفق بود.");
      if (isGiftCardOrderBlockedError(err)) {
        // Price, availability or balance moved: review the product again.
        otp.close();
        void refreshProduct();
      }
      otp.setError(message);
    }
  };

  const notFound = requestedRegion ? fallbackBrandQ.isError : brandQ.isError;
  if (notFound) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-16 text-center">
        <p className="text-sm font-bold text-foreground">
          این گیفت کارت پیدا نشد.
        </p>
        <Button asChild variant="secondary">
          <Link href="/gift-cards">بازگشت به گیفت کارت‌ها</Link>
        </Button>
      </div>
    );
  }
  if (!brand) return <BrandPageSkeleton />;

  const faceValue = denomination
    ? formatFaceValue(denomination.face_value, brand.currency_code)
    : undefined;
  const usdt = (value: string) => `${formatUsdtAmount(value)} USDT`;
  const issuanceCost = price
    ? usdt(issuanceCostUsdt(price.feeUsdt, price.taxUsdt))
    : "—";
  const hasDiscount = !!price && hasDiscountAmount(price.discountUsdt);
  // The rate and spelling belong to the code, not to the selection, so the
  // previous answer still describes it while the next selection is priced.
  const knownDiscount =
    discountQuoteQ.data?.discount_code?.toLowerCase() ===
    discountCode?.toLowerCase()
      ? discountQuoteQ.data
      : undefined;
  const discountTerms = {
    rate: knownDiscount?.discount_rate,
    target: knownDiscount?.discount_target_type,
  };
  // The code as the server spells it, once it has answered.
  const discountLabel = knownDiscount?.discount_code ?? discountCode;
  const totalText = price ? usdt(price.totalUsdt) : "—";
  const balanceText = isBalanceVisible ? usdt(funding.availableUsdt) : "*****";
  const originalTotalText =
    price && hasDiscount
      ? usdt(decimalize(price.totalUsdt).add(price.discountUsdt).toFixed(2))
      : undefined;

  // What the coupon says under the code.
  // The server's own reason whenever it gave one; ours only when it did not.
  const discountNote = discountFailed
    ? extractApiErrorMessage(
        discountQuoteQ.error,
        isGiftCardDiscountCodeError(discountQuoteQ.error)
          ? "این کد برای این سفارش قابل استفاده نیست."
          : "بررسی کد تخفیف ناموفق بود. دوباره تلاش کنید."
      )
    : discountQuote && !discountActive
      ? "این کد برای این سفارش تخفیفی ندارد."
      : knownDiscount && hasDiscountAmount(knownDiscount.discount_usdt)
        ? discountTermsText(discountTerms)
        : undefined;
  const applyDiscountError = applyDiscount.error
    ? extractApiErrorMessage(
        applyDiscount.error,
        isGiftCardDiscountCodeError(applyDiscount.error)
          ? "این کد تخفیف معتبر نیست. آن را بررسی و دوباره وارد کنید."
          : "بررسی کد تخفیف ناموفق بود. دوباره تلاش کنید."
      )
    : null;

  const confirmRows: DetailRow[] = price
    ? [
        {
          label: "گیفت کارت",
          value: `${brand.name} (${brand.country_code})`,
          latin: true,
        },
        {
          label: "مبلغ و تعداد",
          value: `${faceValue} × ${quantity}`,
          latin: true,
        },
        { label: "قیمت کارت", value: usdt(price.subtotalUsdt), latin: true },
        { label: "هزینه صدور", value: issuanceCost, latin: true },
        ...(hasDiscount
          ? [
              ...(discountLabel
                ? [{ label: "کد تخفیف", value: discountLabel, latin: true }]
                : []),
              {
                label: discountRowLabel(discountTerms),
                value: `−${usdt(price.discountUsdt)}`,
                latin: true,
                valueClassName: DISCOUNT_TEXT_CLASS,
              },
            ]
          : []),
      ]
    : [];

  const buyLabel = buyDisabled
    ? "خرید موقتاً غیرفعال است"
    : denomination
      ? `خرید ${quantity > 1 ? `${quantity.toLocaleString("fa-IR")} کارت ` : ""}${faceValue}`
      : "مبلغ را انتخاب کنید";

  const buyButton = (id: string) =>
    needsKyc ? (
      <Button asChild className={cn(BUY_BUTTON_CLASS, "gap-1")}>
        <Link href={kycHref} id={`${id}-kyc`} data-attr={`${id}-kyc`}>
          احراز هویت سطح یک
          <ChevronLeft className="size-4" />
        </Link>
      </Button>
    ) : (
      <Button
        className={BUY_BUTTON_CLASS}
        disabled={!canBuy}
        onClick={() => {
          otp.setError(null);
          setConfirmOpen(true);
        }}
        id={id}
        data-attr={id}
      >
        {buyLabel}
      </Button>
    );

  const buyError = otp.error && !otp.open && !confirmOpen && (
    <p role="alert" className="text-center text-xs text-destructive">
      {otp.error}
    </p>
  );

  return (
    <div className="mx-auto w-full max-w-[1072px] px-4 pt-4 pb-44 lg:pt-8 lg:pb-10">
      <BackLink href="/gift-cards" id="gift-card-brand-back" />

      {/* Mobile: product → purchase → how to redeem. Desktop: product and how
          to redeem on one side, the purchase panel on the other. */}
      <div className="mt-4 flex flex-col gap-6 lg:mt-6 lg:flex-row lg:items-start">
        <div className="contents lg:flex lg:w-[520px] lg:shrink-0 lg:flex-col lg:gap-6">
          <ProductInfo
            className="order-1 lg:order-none"
            artId={brand.slug}
            brandName={brand.name}
            brandNameFa={brand.name_fa}
            region={region}
            amount={faceValue}
            description={brand.description_fa}
          />
          <RedeemSteps
            className="order-3 lg:order-none"
            instructions={redeemMarkdown(brand.redemption_instructions_fa)}
          />
        </div>

        <section
          aria-label="خرید"
          className="order-2 flex min-w-0 flex-col gap-6 lg:order-none lg:flex-1 lg:gap-8 lg:rounded-2xl lg:bg-background lg:p-6"
        >
          <div className="flex flex-col gap-2 lg:gap-4">
            <h2 className="text-sm font-bold text-primary lg:text-base">
              کشور
            </h2>
            <RegionSelect
              regions={regionsQ.data}
              allowed={allowedRegions}
              ranges={regionRanges}
              value={brand.country_code}
              onChange={(code) => {
                rememberGiftCardRegion(code);
                router.replace(`${pathname}?region=${code}`, {
                  scroll: false,
                });
              }}
            />
            {regionMismatch && (
              <Notice
                tone="blue"
                role="status"
                title={`${brand.name_fa} در ${requestedRegionInfo?.nameFa ?? requestedRegion} عرضه نمی‌شود`}
              >
                کشور {region?.nameFa} نمایش داده شده است.
              </Notice>
            )}
            {brand.region_warning_fa && (
              <Notice
                tone="amber"
                title={`حساب منطقه‌ی ${region?.nameFa ?? brand.country_code}`}
              >
                {brand.region_warning_fa}
              </Notice>
            )}
          </div>

          <DenominationPicker
            denominations={denominations}
            currency={brand.currency_code}
            value={denominationUuid ?? ""}
            onChange={setSelection}
          />

          <QuantityStepper
            value={quantity}
            onChange={setQuantity}
            max={maxQuantity}
          />

          <DiscountCode
            code={discountCode ? discountLabel : null}
            state={
              discountPricing
                ? "pricing"
                : discountActive
                  ? "active"
                  : "inactive"
            }
            note={discountNote}
            onRetry={
              discountFailed &&
              !isGiftCardDiscountCodeError(discountQuoteQ.error)
                ? () => void discountQuoteQ.refetch()
                : undefined
            }
            onApply={applyDiscountCode}
            isApplying={applyDiscount.isPending}
            error={applyDiscountError}
            onErrorClear={applyDiscount.reset}
            onRemove={removeDiscountCode}
          />

          <div className="hidden h-px w-full bg-muted lg:block" />

          <dl
            className="flex flex-col gap-2 rounded-2xl bg-primary-foreground p-4 text-[13px] lg:gap-4 lg:rounded-none lg:bg-transparent lg:p-0 lg:text-sm"
            aria-live="polite"
          >
            {/* The quantity is set right above: one row for what the cards
                cost, with the sum spelled out only when there is one. */}
            <SummaryRow
              label={
                <>
                  قیمت کارت
                  {price && quantity > 1 && (
                    <span dir="ltr" className="gc-latin mr-1.5 text-xs">
                      {quantity} × {formatUsdtAmount(price.unitUsdt)}
                    </span>
                  )}
                </>
              }
              value={price ? usdt(price.subtotalUsdt) : "—"}
            />
            <SummaryRow label="هزینه صدور" value={issuanceCost} />
            {discountPricing ? (
              <SummaryRow
                label={discountRowLabel(discountTerms)}
                value={<Skeleton className="h-5 w-20" />}
              />
            ) : (
              price &&
              hasDiscount && (
                <SummaryRow
                  label={discountRowLabel(discountTerms)}
                  value={`−${usdt(price.discountUsdt)}`}
                  valueClassName={DISCOUNT_TEXT_CLASS}
                  className="motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in-0"
                />
              )
            )}
            <div className="hidden items-center justify-between gap-4 border-t border-muted pt-4 text-primary lg:flex">
              <dt className="text-lg font-bold">مجموع</dt>
              <dd>
                <TotalValue
                  total={totalText}
                  original={originalTotalText}
                  pending={discountPricing}
                  className="text-2xl font-bold"
                  originalClassName="text-sm"
                  skeletonClassName="h-8 w-36"
                />
              </dd>
            </div>
            {/* Mobile shows the balance under the total in the sticky bar. */}
            <SummaryRow
              className="hidden lg:flex"
              label="موجودی تتر"
              value={balanceText}
              valueClassName={
                insufficient ? "text-destructive" : "text-muted-foreground"
              }
            />
          </dl>

          {needsKyc && (
            <Notice
              tone="blue"
              role="status"
              title="برای خرید، احراز هویت سطح یک لازم است"
            >
              می‌توانید مبلغ و تعداد را انتخاب کنید؛ برای ثبت سفارش ابتدا{" "}
              <Link
                href={kycHref}
                className="font-bold underline underline-offset-2"
                id="gift-card-kyc-link"
                data-attr="gift-card-kyc-link"
              >
                احراز هویت سطح یک را تکمیل کنید
              </Link>
              .
            </Notice>
          )}

          {/* One blocker at a time: verification comes before the balance. */}
          {!needsKyc && insufficient && shortfall && (
            <Notice tone="red" role="alert" title="موجودی کافی نیست">
              <span dir="ltr" className="gc-latin">
                {usdt(shortfall.toFixed(2))}
              </span>{" "}
              کم دارید. برای ادامه،{" "}
              <Link
                href="/deposit/crypto"
                className="font-bold underline underline-offset-2"
                id="gift-card-deposit-link"
                data-attr="gift-card-deposit-link"
              >
                کیف پول تتر خود را شارژ کنید
              </Link>
              .
            </Notice>
          )}

          <div className="hidden flex-col gap-2 lg:flex">
            {buyButton("gift-card-buy-cta")}
            {buyError}
            {offline.notice}
          </div>
        </section>
      </div>

      {/* Mobile: the total and the button stay on screen. */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex flex-col gap-4 border-t border-muted bg-background px-4 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] lg:hidden">
        <dl className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-4 text-primary">
            <dt className="text-sm font-bold">مجموع</dt>
            <dd>
              <TotalValue
                total={totalText}
                original={originalTotalText}
                pending={discountPricing}
                className="text-lg font-bold"
                originalClassName="text-xs"
                skeletonClassName="h-7 w-28"
              />
            </dd>
          </div>
          <SummaryRow
            className="text-xs"
            label="موجودی تتر"
            value={balanceText}
            valueClassName={cn(
              "font-normal",
              insufficient ? "text-destructive" : "text-muted-foreground"
            )}
          />
        </dl>
        {buyButton("gift-card-buy-cta-mobile")}
        {buyError}
        {offline.notice}
      </div>

      <ConfirmPurchaseSheet
        open={confirmOpen && !otp.open}
        onOpenChange={setConfirmOpen}
        rows={confirmRows}
        total={totalText}
        onConfirm={() => void otp.request()}
        isPending={otp.isSending}
        error={otp.error}
      />

      <ActionOtpSheet
        open={otp.open}
        onOpenChange={(o) => !o && otp.close()}
        title="کد تایید را وارد کنید"
        confirmLabel="تایید و پرداخت"
        phoneNumber={phoneNumber}
        expiresAt={otp.expiresAt}
        onConfirm={(code) => void handleConfirm(code)}
        onResend={() => void otp.request()}
        isSubmitting={createOrder.isPending}
        error={otp.error}
        idPrefix="gift-card-buy"
      />
    </div>
  );
}
