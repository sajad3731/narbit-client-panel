"use client";

import { useEffect, useState } from "react";

import CoinCardsSection from "./_components/CoinCardsSection";
import CoinsList from "./_components/CoinsList";
import PopularCoinSection from "./_components/PopularCoinSection";

const SM_BREAKPOINT = 640;

const MarketPage = () => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () =>
      setIsMobile(
        typeof window !== "undefined" && window.innerWidth < SM_BREAKPOINT
      );
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return (
    <>
      {/* <Script
        id="markets-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      /> */}
      <div className="min-h-dvh w-full overflow-x-hidden! py-4 md:pt-8 md:pb-20">
        <h1 className="container mx-auto mb-6 max-w-[880px] px-4 text-xl font-bold text-foreground lg:px-0">
          بازار لحظه‌ای ارزهای دیجیتال
        </h1>
        <CoinCardsSection isMobile={isMobile} />
        <CoinsList isMobile={isMobile} />
        <PopularCoinSection />
      </div>
    </>
  );
};

export default MarketPage;
