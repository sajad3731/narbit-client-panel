import { getDictionary } from "../i18n";
import { HeroSection } from "./_components/hero-section";
import { ShortFeaturesSection } from "./_components/short-features-section";
import WhyNarbitSection from "./_components/why-narbit-section";
import { StartTradeSection } from "./_components/start-trade-section";
import { GuidelineSection } from "./_components/guideline-section";
import { AboutNarbitCollapse } from "./_components/about-narbit-collapse";
import { CryptocurrenciesSection } from "./_components/cryptocurrencies-section";
import { Footer } from "./_components/footer";
import HomeAppSection from "./_components/home-app-section";
import { type Metadata } from "next";
import HomeFaq from "./_components/HomeFaq";
import { safeJsonLd } from "@/lib/utils/safeJsonLd";
import {
  alternatesFor,
  canonicalUrl,
  openGraphLocale,
  robotsFor,
  twitterCard,
  CONTENT_LAST_MODIFIED,
} from "@/lib/utils/seo";
import { homeFaqData } from "./_components/constants";

// const guidelineSteps = [
//   {
//     title:"",
//     description:""
//   }
// ]

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  const app = dict.app as Record<string, string> | undefined;

  return {
    title: app?.seo_name,
    description: app?.description,
    robots: robotsFor(),
    alternates: alternatesFor("/"),
    openGraph: {
      type: "website",
      url: canonicalUrl("/"),
      title: app?.seo_name,
      description: app?.description,
      ...openGraphLocale(),
    },
    twitter: twitterCard(app?.seo_name, app?.description),
  };
}

async function buildJsonLd() {
  const dict = await getDictionary();
  const app = dict.app as Record<string, string> | undefined;
  const guideline = dict.guideline as {
    title: string;
    button: string;
    items: Record<string, { title: string; description: string }>;
  };

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://narbit-landing-demo.sajad-mahdian.workers.dev";

  const guidelineItems = [
    { number: 1, key: "item1" },
    { number: 2, key: "item2" },
    { number: 3, key: "item3" },
  ].map(({ number, key }) => ({
    number,
    ...guideline.items[key],
  }));

  const howToSchema = {
    "@type": "HowTo",
    "@id": `${baseUrl}/#howto`,
    name: guideline.title,
    step: guidelineItems.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.title,
      text: step.description,
    })),
  };

  const faqSchema =
    homeFaqData.length > 0
      ? {
          "@type": "FAQPage",
          "@id": `${baseUrl}/#faq`,
          mainEntity: homeFaqData.map((item) => ({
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
        "@id": `${baseUrl}/#webpage`,
        url: `${baseUrl}`,
        name: app?.seo_name,
        description: app?.description,
        isPartOf: { "@id": `${baseUrl}/#website` },
        publisher: { "@id": `${baseUrl}/#organization` },
        datePublished: "2024-01-15T08:00:00+03:30",
        dateModified: CONTENT_LAST_MODIFIED,
        inLanguage: "fa_IR",
      },
      ...(howToSchema ? [howToSchema] : []),
      ...(faqSchema ? [faqSchema] : []),
    ],
  };
}

export default async function HomePage() {
  const dict = await getDictionary();
  const jsonLd = await buildJsonLd();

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
      <div className="flex min-h-dvh flex-col items-center justify-center bg-background text-center">
        <HeroSection dictionary={dict} />
        <ShortFeaturesSection dictionary={dict} />
        <CryptocurrenciesSection dictionary={dict} />
        <WhyNarbitSection dictionary={dict} />
        <HomeAppSection dictionary={dict} />
        <GuidelineSection dictionary={dict} />
        <AboutNarbitCollapse dictionary={dict} />
        <HomeFaq dictionary={dict} />
        <StartTradeSection dictionary={dict} />
        <Footer dictionary={dict} />
      </div>
    </>
  );
}
