import { type Metadata } from "next";
import { getDictionary } from "@/i18n";
import { safeJsonLd } from "@/lib/utils/safeJsonLd";
import {
  alternatesFor,
  canonicalUrl,
  openGraphLocale,
  robotsFor,
  twitterCard,
  WITHDRAWAL_TIMES_LAST_MODIFIED,
} from "@/lib/utils/seo";
import HeroSection from "./_components/HeroSection";
import MethodsSection from "./_components/MethodsSection";
import ScheduleSection from "./_components/ScheduleSection";
import WithdrawalTimesFaq from "./_components/Faq";
import { faqData } from "./_components/constants";
import { StartTradeSection } from "../../_components/start-trade-section";
import { Footer } from "../../_components/footer";
import { RelatedGuides } from "../_components/related-guides";

interface WithdrawalTimesMetadataType {
  title: string;
  description: string;
  breadcrumb: {
    item1: string;
    item2: string;
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  const t = dict.withdrawalTimesMetadata as Record<string, string> | undefined;

  return {
    title: t?.title,
    description: t?.description,
    robots: robotsFor(),
    alternates: alternatesFor("/faq/withdrawal-times"),
    openGraph: {
      type: "website",
      url: canonicalUrl("/faq/withdrawal-times"),
      title: t?.title,
      description: t?.description,
      ...openGraphLocale(),
    },
    twitter: twitterCard(t?.title, t?.description),
  };
}

function buildJsonLd(t: WithdrawalTimesMetadataType) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://narbit-landing-demo.sajad-mahdian.workers.dev";
  const pageUrl = `${baseUrl}/faq/withdrawal-times`;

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
        dateModified: WITHDRAWAL_TIMES_LAST_MODIFIED,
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
        mainEntity: faqData.map((item) => ({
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

const WithdrawalTimesPage = async () => {
  const dict = await getDictionary();
  const t =
    dict.withdrawalTimesMetadata as unknown as WithdrawalTimesMetadataType;
  const jsonLd = buildJsonLd(t);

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
        <HeroSection breadcrumb={t.breadcrumb} />
        <MethodsSection />
        <ScheduleSection />
        <WithdrawalTimesFaq dictionary={dict} />
        <RelatedGuides current="/faq/withdrawal-times" />
        <StartTradeSection dictionary={dict} />
        <Footer dictionary={dict} />
      </div>
    </>
  );
};

export default WithdrawalTimesPage;
