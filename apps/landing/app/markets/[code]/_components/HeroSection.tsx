import { type Dictionary } from "@narbit/i18n";
import { getMarketStats } from "@/lib/utils/get-market-stats";
import { pickMarketStatsItem } from "@/lib/utils/market-stats";
import { getCoinPage } from "@/lib/content/coin";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@narbit/uikit";
import Image from "next/image";
import Link from "next/link";
import React from "react";

import { ChevronLeft } from "lucide-react";
import SimpleTrade from "../../_components/SimpleTrade";
import { interpolate } from "@/i18n";
import HeroSectionPriceCard from "./HeroSectionPriceCard";

interface HeroSectionProps {
  dictionary: Dictionary;
  code: string;
}

const HeroSection = async ({ dictionary, code }: HeroSectionProps) => {
  const t = dictionary.coinHeroSection as {
    breadcrumb: {
      item1: string;
      item2: string;
    };
    title: string;
    description: string;
    lastPrice: string;
    refreshTime: string;
  };

  const g = dictionary.general as {
    usdt: string;
    tmn: string;
    days: string;
  };

  /**
   * Identity (name, ticker, logo) comes from the coin content bundle rather
   * than the price feed: it is what the <h1>, the breadcrumb and the alt text
   * are built from, so a price-endpoint blip must not be able to blank it.
   */
  const [coin, marketStats] = await Promise.all([
    getCoinPage(code),
    getMarketStats(code),
  ]);

  const info = pickMarketStatsItem(marketStats, code);
  const meta = coin?.description?.currency_type_meta;

  const upperCode = code.toUpperCase();
  const logoUrl = meta?.logo_url ?? info?.currency.logo_url ?? "";
  const persianName =
    meta?.persian_name ?? info?.currency.persian_name ?? upperCode;
  const coinName = persianName;

  return (
    <>
      <div className="relative w-full overflow-hidden bg-primary-foreground pt-[102px] pb-10 md:pt-[120px] lg:pb-18">
        {/* eslint-disable @next/next/no-img-element -- decorative blurred coin logos; remote URL sized via CSS */}
        <img
          src={logoUrl}
          alt=""
          aria-hidden
          className="absolute bottom-[55px] left-[-155px] z-2 w-[180px] blur-[10px] md:right-[-5.5%] md:bottom-[103px] md:w-[11%] 2xl:hidden"
        />
        <img
          src={logoUrl}
          alt=""
          aria-hidden
          className="absolute bottom-[-60px] left-[140px] z-2 w-[90px] blur-[10px] md:right-[15%] md:bottom-[-5%] md:w-[4.8%] md:blur-md 2xl:hidden"
        />

        <img
          src={logoUrl}
          alt=""
          aria-hidden
          className="absolute bottom-[-70px] -left-10 z-1 w-[200px] opacity-80 blur-[50px] md:right-[-5%] md:bottom-[-22%] md:w-[20%] md:blur-[80px] 2xl:hidden"
        />
        {/* eslint-enable @next/next/no-img-element */}
        <div className="relative z-4 mx-auto flex w-full justify-between px-4 lg:max-w-[1072px]">
          {/* eslint-disable @next/next/no-img-element -- decorative blurred coin logos; remote URL sized via CSS */}
          <img
            src={logoUrl}
            alt=""
            aria-hidden
            className="absolute right-[-20%] bottom-10 z-2 hidden w-[15%] blur-[10px] 2xl:block"
          />
          <img
            src={logoUrl}
            alt=""
            aria-hidden
            className="absolute right-[5%] bottom-[-22%] z-2 hidden w-[7%] blur-md 2xl:block"
          />

          <img
            src={logoUrl}
            alt=""
            aria-hidden
            className="absolute right-[-15%] bottom-[-40%] z-1 hidden w-[20%] opacity-80 blur-[80px] 2xl:block"
          />
          {/* eslint-enable @next/next/no-img-element */}
          <div className="lg:mt-14">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link
                      href={`/`}
                      data-attr="landing-coin-breadcrumb-link-go-to-home"
                      id="landing-coin-breadcrumb-link-go-to-home"
                    >
                      {t?.breadcrumb?.item1}
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator>
                  <ChevronLeft className="mx-2 h-4 w-4" />
                </BreadcrumbSeparator>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link
                      href={`/markets`}
                      data-attr="landing-coin-breadcrumb-link-go-to-markets"
                      id="landing-coin-breadcrumb-link-go-to-markets"
                    >
                      {t?.breadcrumb?.item2}
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator>
                  <ChevronLeft className="mx-2 h-4 w-4" />
                </BreadcrumbSeparator>
                <BreadcrumbItem>
                  <BreadcrumbPage>{persianName}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <div className="mt-6 flex items-center gap-x-2 lg:mt-8">
              <Image
                src={logoUrl}
                alt={`${coinName} (${upperCode}) logo`}
                width={40}
                height={40}
                className="h-10 w-10 rounded-full"
              />
              <h1 className="text-xl font-bold text-foreground lg:text-3xl">
                {t?.title} {coinName} {upperCode}
              </h1>
            </div>
            <p className="mt-6 font-medium text-muted-foreground lg:mt-4 lg:max-w-[480px] lg:text-xs">
              {interpolate(t?.description, {
                coinCode: upperCode,
                coinName,
              })}
            </p>
            <HeroSectionPriceCard code={code} g={g} t={t} initialInfo={info} />
          </div>
          <div className="hidden w-[332px] lg:block">
            <SimpleTrade
              dictionary={dictionary}
              type="desktop"
              fixedBaseCoinCode={info?.currency.code ?? upperCode}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default HeroSection;
