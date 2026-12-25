import type { Metadata } from "next";
import { Footer } from "../_components/footer";
import { StartTradeSection } from "../_components/start-trade-section";
import BusinessPartnershipHeroSection from "./_components/BusinessPartnershipHeroSection";
import BusinessPartnershipServices from "./_components/BusinessPartnershipServices";
import StartPartnerShip from "./_components/StartPartnerShip";
import { getDictionary } from "@/i18n";
import {
  alternatesFor,
  canonicalUrl,
  openGraphLocale,
  robotsFor,
  twitterCard,
} from "@/lib/utils/seo";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  const t = dict.businessPartnershipMetadata as
    | Record<string, string>
    | undefined;

  return {
    title: t?.title,
    description: t?.description,
    robots: robotsFor(),
    alternates: alternatesFor("/business-partnership"),
    openGraph: {
      type: "website",
      url: canonicalUrl("/business-partnership"),
      title: t?.title,
      description: t?.description,
      ...openGraphLocale(),
    },
    twitter: twitterCard(t?.title, t?.description),
  };
}

const BusinessPartnershipPage = async () => {
  const dict = await getDictionary();
  return (
    <div className="min-h-dvh w-screen overflow-x-hidden! scroll-smooth">
      <BusinessPartnershipHeroSection />
      <BusinessPartnershipServices />
      <StartPartnerShip />
      <StartTradeSection dictionary={dict} />
      <Footer dictionary={dict} />
    </div>
  );
};

export default BusinessPartnershipPage;
