import { interpolate } from "@/i18n";
import { getCoinPage } from "@/lib/content/coin";
import { panelTradeCta } from "@/lib/utils/panel-links";
import { type Dictionary } from "@narbit/i18n";
import { Button } from "@narbit/uikit";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import BuyGuidePriceCopy from "./BuyGuidePriceCopy";

interface BuyGudieSectionProps {
  dictionary: Dictionary;
  code: string;
}

const STEP_KEYS = ["item1", "item2", "item3"] as const;

/**
 * "How to buy <coin>" — the visible counterpart of the page's HowTo JSON-LD.
 *
 * The whole section used to be a client component gated on two OTC quotes, so
 * none of this copy — including the three steps the structured data claims are
 * on the page — reached the HTML. Only the live buy/sell price line still needs
 * a client fetch; everything else is server rendered.
 *
 * The CTA deliberately omits `signedIn` (see `panelTradeCta`): the signin URL is
 * correct for both cases, so the link does not have to wait for the client.
 */
const BuyGudieSection = async ({ code, dictionary }: BuyGudieSectionProps) => {
  const t = dictionary.marketsCoinBuyGudieSection as {
    steps: Record<(typeof STEP_KEYS)[number], string>;
    title: string;
    subttitle: string;
    title2: string;
    description: string;
    button: string;
  };

  const coin = await getCoinPage(code);
  const coinName = coin?.description?.currency_type_meta?.persian_name ?? code;

  return (
    <section
      className="relative w-full overflow-hidden bg-primary-foreground px-4 py-20"
      id="howto"
    >
      {/* Blur circle at top */}
      <div
        className="absolute rounded-full bg-orange-600 blur-[180px] md:hidden"
        style={{
          width: "400px",
          height: "400px",
          top: "-450px",
          left: "50%",
          transform: "translateX(-50%)",
        }}
      />

      <div className="mx-auto flex w-full max-w-[1040px] flex-col md:items-center">
        <h2 className="text-xl font-bold text-foreground md:text-center md:text-3xl">
          {interpolate(t?.title, { coinName: `${coinName} (${code})` })}
        </h2>
        <p className="mt-6 text-xs text-muted-foreground md:mt-2 md:text-center">
          {t?.subttitle}
        </p>
        <div className="mt-6 flex flex-col gap-x-6 gap-y-4 md:mt-10 md:flex-row">
          {STEP_KEYS.map((key, index) => (
            <div
              key={key}
              className="flex flex-1 flex-row items-center gap-x-2 gap-y-6 md:flex-col"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-600 text-2xl font-bold text-background md:h-20 md:w-20">
                {index + 1}
              </div>
              <p className="text-xs font-bold text-foreground md:text-center md:text-base">
                {interpolate(t?.steps?.[key], { coinCode: code })}
              </p>
            </div>
          ))}
        </div>
        <h2 className="mt-6 text-base font-bold text-foreground md:mt-10">
          {interpolate(t?.title2, { coinCode: code })}
        </h2>
        <BuyGuidePriceCopy
          code={code}
          coinName={coinName}
          template={t?.description}
        />
        <Link
          href={panelTradeCta({ base: code })}
          className="blok mt-6 w-full md:mt-10 md:w-auto"
          data-attr="landing-coin-buy-guide-cta-link-go-to-signin"
          id="landing-coin-buy-guide-cta-link-go-to-signin"
          data-ph-capture-attribute-asset={code}
        >
          <Button
            variant="outline"
            className="w-full bg-transparent md:w-auto"
            size={"lg"}
          >
            {t?.button}
            <ChevronLeft className="mx-2 h-4 w-4" />
          </Button>
        </Link>
      </div>
    </section>
  );
};

export default BuyGudieSection;
