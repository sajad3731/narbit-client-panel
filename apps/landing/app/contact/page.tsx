import { getDictionary } from "../../i18n";
import Description from "./_components/Description";
import FormAndInfo from "./_components/FormAndInfo";
import { StartTradeSection } from "../_components/start-trade-section";
import { Footer } from "../_components/footer";
import { type Metadata } from "next";
import {
  alternatesFor,
  canonicalUrl,
  CONTENT_LAST_MODIFIED,
  openGraphLocale,
  robotsFor,
  twitterCard,
} from "@/lib/utils/seo";
import { safeJsonLd } from "@/lib/utils/safeJsonLd";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  const t = dict.contactMetadata as Record<string, string> | undefined;

  return {
    title: t?.title,
    description: t?.description,
    robots: robotsFor(),
    alternates: alternatesFor("/contact"),
    openGraph: {
      type: "website",
      url: canonicalUrl("/contact"),
      title: t?.title,
      description: t?.description,
      ...openGraphLocale(),
    },
    twitter: twitterCard(t?.title, t?.description),
  };
}

async function buildJsonLd() {
  const dict = await getDictionary();
  const t = dict.contactMetadata as {
    title: string;
    description: string;
    breadcrumb: {
      item1: string;
      item2: string;
    };
  };

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://narbit-landing-demo.sajad-mahdian.workers.dev";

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
        "@id": `${baseUrl}/contact/#webpage`,
        url: `${baseUrl}/contact`,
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
        "@id": `${baseUrl}/contact/#breadcrumb`,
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
            item: `${baseUrl}/contact`,
          },
        ],
      },
    ],
  };
}

export default async function ContactPage() {
  const dict = await getDictionary();
  const jsonLd = await buildJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <div className="flex min-h-dvh w-screen flex-col items-center overflow-x-hidden! pt-16 lg:pt-20">
        <Description />
        <FormAndInfo />
        <StartTradeSection dictionary={dict} />
        <Footer dictionary={dict} />
      </div>
    </>
  );
}
