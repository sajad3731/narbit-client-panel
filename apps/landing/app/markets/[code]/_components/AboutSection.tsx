import { type Dictionary } from "@narbit/i18n";
import React from "react";
import { AboutComponent } from "../../_components/AboutComponent";
import { getCoinPage } from "@/lib/content/coin";

interface AboutSectionProps {
  dictionary: Dictionary;
  code: string;
}

/**
 * The coin's long description — by some margin the largest body of unique text
 * on the page, and the reason this route exists for search at all.
 *
 * This used to be a client component driven by `useContentGetCoinPageBundle`,
 * so the text only appeared after hydration and never reached the HTML. The
 * fetch is cached (`getCoinPage`), which is what lets it prerender.
 */
const AboutSection = async ({ dictionary, code }: AboutSectionProps) => {
  const coin = await getCoinPage(code);
  const htmlContent = coin?.description?.long_description_html ?? undefined;

  if (!htmlContent) return null;

  return (
    <div className="w-full">
      <AboutComponent dictionary={dictionary} htmlContent={htmlContent} />
    </div>
  );
};

export default AboutSection;
