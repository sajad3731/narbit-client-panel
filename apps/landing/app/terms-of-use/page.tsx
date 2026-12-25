import { terms } from "./constants";
import { type Metadata } from "next";
import { getDictionary } from "@/i18n";
import { safeJsonLd } from "@/lib/utils/safeJsonLd";
import {
  alternatesFor,
  canonicalUrl,
  openGraphLocale,
  robotsFor,
  twitterCard,
  CONTENT_LAST_MODIFIED,
} from "@/lib/utils/seo";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  const t = dict.termsOfUseMetadata as Record<string, string> | undefined;

  return {
    title: t?.title,
    description: t?.description,
    robots: robotsFor(),
    alternates: alternatesFor("/terms-of-use"),
    openGraph: {
      type: "website",
      url: canonicalUrl("/terms-of-use"),
      title: t?.title,
      description: t?.description,
      ...openGraphLocale(),
    },
    twitter: twitterCard(t?.title, t?.description),
  };
}

async function buildJsonLd() {
  const dict = await getDictionary();
  const t = dict.termsOfUseMetadata as {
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
        "@id": `${baseUrl}/terms-of-use/#webpage`,
        url: `${baseUrl}/terms-of-use`,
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
        "@id": `${baseUrl}/terms-of-use/#breadcrumb`,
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
            item: `${baseUrl}/terms-of-use`,
          },
        ],
      },
    ],
  };
}

const TermsOfUsePage = async () => {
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
      <div className="container mx-auto bg-background px-4 pt-[102px] pb-10 md:pt-[120px]">
        <h1 className="text-2xl font-bold text-foreground md:text-3xl">
          تعهدنامه و الزامات استفاده از خدمات صرافی ناربیت
        </h1>
        <p className="mt-4 text-sm font-medium text-foreground">
          آخرین بروزرسانی تیرماه 1405{" "}
        </p>
        <p className="mt-4 text-sm font-medium text-muted-foreground">
          کاربران با ثبت‌نام و استفاده از پلتفرم ناربیت، ضمن پذیرش کامل مفاد این
          سند، متعهد می‌گردند که در استفاده از خدمات ناربیت کلیهٔ الزامات
          قانونی، اصول حرفه‌ای و شرایط اعلام‌شده استفاده از خدمات ناربیت را
          رعایت نمایند. بدیهی است ثبت‌نام، ایجاد حساب کاربری و بهره‌مندی از
          خدمات، به‌منزلهٔ امضای قرارداد میان کاربر و ناربیت تلقی می‌گردد.
        </p>
        <p className="mt-4 text-sm font-medium text-muted-foreground">
          ناربیت این حق را برای خود محفوظ می‌دارد که در هر زمان مفاد این سند را
          به‌روزرسانی، اصلاح یا تغییر دهد. در صورت اعمال هرگونه تغییر، نسخهٔ
          جدید یا تغییرات از طریق کانال‌های ارتباطی رسمی ناربیت به کاربران
          اطلاع‌رسانی شده و هم‌زمان از طریق همین صفحه در دسترس قرار
          می‌گیرد.ادامهٔ استفاده از خدمات ناربیت نیز به منزلهٔ پذیرش نسخهٔ
          به‌روزشده  تلقی خواهد شد.
        </p>
        <h2 className="my-4 text-xl font-bold text-foreground">
          شرایط و تعهدات کاربر
        </h2>
        <ul className="w-full list-disc ps-5">
          {terms.map((item, index) => (
            <li
              key={index}
              className="mt-1 text-sm font-medium text-muted-foreground"
            >
              {item}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
};

export default TermsOfUsePage;
