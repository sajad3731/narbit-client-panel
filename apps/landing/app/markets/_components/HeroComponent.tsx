import { type Dictionary } from "@narbit/i18n";
import { panelTradeCta } from "@/lib/utils/panel-links";
import { Button, Skeleton } from "@narbit/uikit";
import Link from "next/link";
import Image from "next/image";
import React, { type ReactNode } from "react";

import { ChevronLeft } from "lucide-react";
import SimpleTrade from "./SimpleTrade";

interface HeroComponentProps {
  title: string;
  description: string;
  breadcrumb: ReactNode;
  dictionary: Dictionary;
  isLoading?: boolean;
}

function HeroComponent({
  dictionary,
  title,
  description,
  breadcrumb,
  isLoading = false,
}: HeroComponentProps) {
  const t = dictionary.marketHeroComponent as {
    button: string;
  };

  return (
    <div className="relative w-full overflow-hidden bg-primary-foreground pt-[102px] pb-10 md:pt-[120px] lg:pb-18">
      {/* light-part */}
      <Image
        src="/assets/images/markets/market-hero-light.webp"
        alt=""
        aria-hidden
        width={564}
        height={624}
        className="absolute right-0 bottom-0 hidden md:block"
      />
      <Image
        src="/assets/images/markets/market-hero-light-2.webp"
        alt=""
        aria-hidden
        width={614}
        height={450}
        className="absolute top-0 left-0 hidden md:block"
      />
      <Image
        src="/assets/images/markets/market-hero-light-mobile.webp"
        alt=""
        aria-hidden
        width={266}
        height={181}
        className="absolute bottom-0 left-0 md:hidden"
      />
      {/* content */}
      <div className="relative z-[4] mx-auto flex w-full justify-between px-4 lg:max-w-[1072px]">
        <div className="lg:mt-14">
          {breadcrumb}
          {isLoading ? (
            <Skeleton className="mt-6 h-9 w-28 rounded-full lg:mt-8" />
          ) : (
            <h1 className="mt-6 text-xl font-bold text-foreground md:max-w-[600px] lg:mt-8 lg:text-3xl">
              {title}
            </h1>
          )}
          {isLoading ? (
            <Skeleton className="mt-6 h-20 w-48 rounded-lg lg:mt-4" />
          ) : (
            <p className="mt-6 font-medium text-muted-foreground lg:mt-4 lg:max-w-[480px] lg:text-xs">
              {description}
            </p>
          )}
          <Link
            href={panelTradeCta()}
            data-attr="landing-markets-hero-cta-link-go-to-signin"
            id="landing-markets-hero-cta-link-go-to-signin"
          >
            <Button
              variant="default"
              size="lg"
              className="mt-6 flex h-13 w-[156px] flex-row-reverse lg:mt-8"
            >
              <ChevronLeft className="mx-2 h-4 w-4" /> {t?.button}
            </Button>
          </Link>
        </div>
        <div className="hidden w-[332px] lg:block">
          <SimpleTrade dictionary={dictionary} type="desktop" />
        </div>
      </div>
    </div>
  );
}

export default HeroComponent;
