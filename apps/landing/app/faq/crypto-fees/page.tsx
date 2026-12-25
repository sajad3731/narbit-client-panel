import { type Metadata } from "next";
import { getDictionary } from "@/i18n";
import { safeJsonLd } from "@/lib/utils/safeJsonLd";
import {
  alternatesFor,
  canonicalUrl,
  openGraphLocale,
  robotsFor,
  twitterCard,
} from "@/lib/utils/seo";
import HeroSection from "./_components/HeroSection";
import FeesTable from "./_components/FeesTable";
import LimitsSection from "./_components/LimitsSection";
import TipsSection from "./_components/TipsSection";
import CryptoFeesFaq from "./_components/Faq";
import { CRYPTO_FEES_UPDATED_AT, faqData } from "./_components/constants";
import { buildCoinFaqs, buildFeeRows } from "./_components/format";
import { StartTradeSection } from "../../_components/start-trade-section";
import { Footer } from "../../_components/footer";
import { RelatedGuides } from "../_components/related-guides";

interface CryptoFeesMetadataType {
  title: string;
  description: string;
  breadcrumb: {
    item1: string;
    item2: string;
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  const t = dict.cryptoFeesMetadata as Record<string, string> | undefined;

  return {
    title: t?.title,
    description: t?.description,
    robots: robotsFor(),
    alternates: alternatesFor("/faq/crypto-fees"),
    openGraph: {
      type: "website",
      url: canonicalUrl("/faq/crypto-fees"),
      title: t?.title,
      description: t?.description,
      ...openGraphLocale(),
    },
    twitter: twitterCard(t?.title, t?.description),
  };
}

function buildJsonLd(
  t: CryptoFeesMetadataType,
  faqs: { question: string; answer: string }[]
) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://narbit-landing-demo.sajad-mahdian.workers.dev";
  const pageUrl = `${baseUrl}/faq/crypto-fees`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${baseUrl}/#organization`,
        name: "Narbit",
        alternateName: "ناربیت",
        url: baseUrl,
        logo: {
          "@type": "ImageObject",
          "@id": `${baseUrl}/#logo`,
          url: `/assets/images/dark/logo.webp`,
          caption: "ناربیت",
        },
        contactPoint: {
          "@type": "ContactPoint",
          telephone: "0214568795",
          contactType: "Customer Service",
          areaServed: "IR",
          availableLanguage: ["Persian", "English"],
        },
        sameAs: [
          "https://www.instagram.com/",
          "https://x.com/narbit", //todo
          "https://linkedin.com/company/narbit", //todo
        ],
      },
      {
        "@type": "WebPage",
        "@id": `${pageUrl}/#webpage`,
        url: pageUrl,
        name: t?.title,
        description: t?.description,
        isPartOf: { "@id": `${baseUrl}/#website` },
        publisher: { "@id": `${baseUrl}/#organization` },
        datePublished: "2026-10-21T00:00:00.000Z",
        dateModified: CRYPTO_FEES_UPDATED_AT,
        inLanguage: "fa_IR",
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}/#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: t?.breadcrumb.item1,
            item: `${baseUrl}`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: t?.breadcrumb.item2,
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}/#faq`,
        mainEntity: faqs.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };
}

const CryptoFeesPage = async () => {
  const dict = await getDictionary();
  const t = dict.cryptoFeesMetadata as unknown as CryptoFeesMetadataType;

  const rows = buildFeeRows();
  const faqs = [...faqData, ...buildCoinFaqs(rows)];
  const jsonLd = buildJsonLd(t, faqs);

  return (
    <>
      {/*
          A plain <script>, not next/script: structured data must be part of
          the server-rendered HTML. The JSON-LD is escaped by safeJsonLd.
        */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <div className="flex min-h-dvh w-screen flex-col items-center overflow-x-hidden!">
        <HeroSection
          breadcrumb={t.breadcrumb}
          activeCoinCount={rows.filter((row) => row.isActive).length}
          updatedAt={CRYPTO_FEES_UPDATED_AT}
        />
        <FeesTable rows={rows} />
        <LimitsSection />
        <TipsSection />
        <CryptoFeesFaq dictionary={dict} list={faqs} />
        <RelatedGuides current="/faq/crypto-fees" />
        <StartTradeSection dictionary={dict} />
        <Footer dictionary={dict} />
      </div>
    </>
  );
};

export default CryptoFeesPage;
