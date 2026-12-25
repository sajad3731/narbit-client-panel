import { getDictionary } from "@/i18n";
import HeroSection from "./_components/HeroSection";
import FeaturesSection from "../markets/_components/FeaturesSection";
import WhyNarbitSection from "../_components/why-narbit-section";

import { StartTradeSection } from "../_components/start-trade-section";
import { Footer } from "../_components/footer";
import ApplicationFaq from "./_components/Faq";
import { type Metadata } from "next";
import { safeJsonLd } from "@/lib/utils/safeJsonLd";
import {
  alternatesFor,
  canonicalUrl,
  openGraphLocale,
  robotsFor,
  twitterCard,
  CONTENT_LAST_MODIFIED,
} from "@/lib/utils/seo";
import { faqData } from "./_components/constants";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  const t = dict.applicationMetadata as Record<string, string> | undefined;

  return {
    title: t?.title,
    description: t?.description,
    robots: robotsFor(),
    alternates: alternatesFor("/application"),
    openGraph: {
      type: "website",
      url: canonicalUrl("/application"),
      title: t?.title,
      description: t?.description,
      ...openGraphLocale(),
    },
    twitter: twitterCard(t?.title, t?.description),
  };
}

async function buildJsonLd() {
  const dict = await getDictionary();
  const t = dict.applicationMetadata as {
    title: string;
    description: string;
    breadcrumb: {
      item1: string;
      item2: string;
    };
  };

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://narbit-landing-demo.sajad-mahdian.workers.dev";

  const faqSchema =
    faqData.length > 0
      ? {
          "@type": "FAQPage",
          "@id": `${baseUrl}/application/#faq`,
          mainEntity: faqData.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.answer,
            },
          })),
        }
      : null;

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
        "@id": `${baseUrl}/application/#webpage`,
        url: `${baseUrl}/application`,
        name: t?.title,
        description: t?.description,
        isPartOf: { "@id": `${baseUrl}/#website` },
        publisher: { "@id": `${baseUrl}/#organization` },
        datePublished: "2024-01-15T08:00:00+03:30",
        dateModified: CONTENT_LAST_MODIFIED,
        inLanguage: "fa_IR",
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${baseUrl}/application/#breadcrumb`,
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
            item: `${baseUrl}/application`,
          },
        ],
      },
      ...(faqSchema ? [faqSchema] : []),
    ],
  };
}

const ApplicationPage = async () => {
  const dict = await getDictionary();
  const jsonLd = await buildJsonLd();
  const whyNarbitSectionDictionary = dict.applicationWhyNarbitSection as {
    title: string;
  };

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
        <HeroSection dictionary={dict} />
        <FeaturesSection dictionary={dict} />
        <WhyNarbitSection
          dictionary={dict}
          title={whyNarbitSectionDictionary?.title}
        />
        {/* <AboutNarbitCollapse dictionary={dict} /> */}
        <ApplicationFaq dictionary={dict} />
        <StartTradeSection dictionary={dict} />
        <Footer dictionary={dict} />
      </div>
    </>
  );
};

export default ApplicationPage;
