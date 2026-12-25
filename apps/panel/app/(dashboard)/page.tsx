"use client";

import KycRejectionAlert from "@/components/dashboard/KycRejectionAlert";
import PortfolioSection from "@/components/dashboard/PortfolioSection";
import CryptoMarketSection from "@/components/dashboard/CryptoMarketSection";
import QuickActionsGrid from "@/components/dashboard/QuickActionsGrid";
import KycStatusCard from "@/components/dashboard/KycStatusCard";
import InviteFriendsCard from "@/components/dashboard/InviteFriendsCard";
import VirtualCardWidget from "@/components/dashboard/VirtualCardWidget";
import GiftCardWidget from "@/components/dashboard/GiftCardWidget";
import BannerCarousel from "@/components/banner-carousel";
import CoinCardsSection from "./markets/_components/CoinCardsSection";
import { useIsMobile } from "@narbit/uikit/hooks/use-mobile";
import { ALERT_ANCHOR } from "@/lib/announcements/anchor-keys";

export default function DashboardPage() {
  const isMobile = useIsMobile();

  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 pt-6 pb-24 sm:px-5 lg:pt-4">
      <div className="flex flex-col gap-4 sm:gap-6">
        {/* KYC rejection alert (top of everything) */}
        <KycRejectionAlert />

        {/* Portfolio / Balance */}
        <div data-alert-anchor={ALERT_ANCHOR.DASHBOARD_SUMMARY}>
          <PortfolioSection />
        </div>

        {/* Quick Actions */}
        <div data-alert-anchor={ALERT_ANCHOR.DASHBOARD_QUICK_ACTIONS}>
          <QuickActionsGrid />
        </div>

        {/* Virtual cards: promo before the first card, combined balance after */}
        <VirtualCardWidget />

        {/* Gift card store teaser */}
        <GiftCardWidget />

        {/* Mobile: KYC Status. The desktop copy below carries the same anchor;
            placement picks whichever is rendered. */}
        <div className="sm:hidden" data-alert-anchor={ALERT_ANCHOR.KYC_STATUS}>
          <KycStatusCard />
        </div>

        {/* Banner Carousel */}
        <BannerCarousel uiComponentType="DASHBOARD" />

        {/* Invite Friends + KYC (desktop: side by side, RTL: first = right) */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="hidden sm:block">
            <div data-alert-anchor={ALERT_ANCHOR.KYC_STATUS}>
              <KycStatusCard />
            </div>
          </div>
          <InviteFriendsCard />
        </div>

        <CoinCardsSection
          isMobile={isMobile}
          className={{
            desktop: "p-0!",
            innerDesktop: "max-w-full!",
            mobile: "p-0!",
          }}
        />

        {/* Crypto Market – prices gate on CURRENCY_PRICE, changes on
            WALLET_PNL, replaced inline with "-" (see CryptoMarketSection). */}
        <div data-alert-anchor={ALERT_ANCHOR.DASHBOARD_MARKETS}>
          <CryptoMarketSection />
        </div>
      </div>
    </div>
  );
}
