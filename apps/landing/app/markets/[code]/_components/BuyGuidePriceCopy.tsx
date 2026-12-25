"use client";

import { interpolate } from "@/i18n";
import { type CurrencyType, useContentGetPublicOtcQuote } from "@narbit/data";
import { Skeleton } from "@narbit/uikit";
import { decimalize, formatNumberWithCommas } from "@narbit/utils";

interface Props {
  code: string;
  coinName: string;
  /** `marketsCoinBuyGudieSection.description`, with buyPrice/sellPrice slots. */
  template: string;
}

/**
 * The one part of the buy guide that needs a live OTC quote.
 *
 * Split out so the rest of the section — heading, the three HowTo steps and the
 * CTA, all of which are the copy the `HowTo` JSON-LD describes — can be server
 * rendered instead of sitting behind this fetch's loading gate.
 */
export default function BuyGuidePriceCopy({ code, coinName, template }: Props) {
  const { data: buyData, isPending: isBuyPending } =
    useContentGetPublicOtcQuote(code as CurrencyType, "IRR", { side: "BUY" });

  const { data: sellData, isPending: isSellPending } =
    useContentGetPublicOtcQuote(code as CurrencyType, "IRR", { side: "SELL" });

  if (isBuyPending || isSellPending || !buyData || !sellData) {
    return (
      <Skeleton className="mt-6 h-12 w-full max-w-[500px] rounded-lg md:mt-2" />
    );
  }

  const toToman = (
    price: string | number | null | undefined,
    precision: string | number | null | undefined
  ) =>
    formatNumberWithCommas(
      decimalize(price).dividedBy(10).toDP(decimalize(precision).dp()).toFixed()
    );

  return (
    <p className="mt-6 max-w-[580px] text-xs font-medium text-muted-foreground md:mt-2 md:text-center">
      {interpolate(template, {
        coinName,
        buyPrice: toToman(
          buyData.data.applied_price,
          buyData.data.quote_currency.precision
        ),
        sellPrice: toToman(
          sellData.data.applied_price,
          sellData.data.quote_currency.precision
        ),
      })}
    </p>
  );
}
