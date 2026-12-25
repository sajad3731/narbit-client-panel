import type { Metadata } from "next";
import { getDictionary } from "../../i18n";
import { UnderDevelop } from "../_components/under-develop";
import { alternatesFor } from "@/lib/utils/seo";

/**
 * Under development — renders <UnderDevelop />. Kept out of the index so an
 * empty placeholder never becomes the search result for "invite". Remove the
 * `robots` block (and the robots.ts disallow, and add a sitemap entry) once
 * this ships real content.
 */
export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  const app = dict.app as Record<string, string> | undefined;

  return {
    title: app?.seo_name,
    description: app?.description,
    robots: { index: false, follow: true },
    alternates: alternatesFor("/invite"),
  };
}

export default async function InvitePage() {
  const dict = await getDictionary();

  return <UnderDevelop dictionary={dict} />;
}
