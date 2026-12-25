import { type Dictionary } from "@narbit/i18n";
import Faq from "../../_components/faq";
import { getGlobalFaqs } from "@/lib/content/markets";

interface FaqProps {
  dictionary: Dictionary;
}

/**
 * Site-wide FAQ on /markets.
 *
 * Was a client component reading `useContentListGlobalFaqs`, so the questions
 * and answers never reached the HTML — while the page's FAQPage JSON-LD, built
 * from the very same endpoint on the server, claimed they were there. Both now
 * read the one cached `getGlobalFaqs`.
 */
const MarketsFaq = async ({ dictionary }: FaqProps) => {
  const faqs = await getGlobalFaqs();

  const faqList = (faqs.items ?? [])
    .filter((item) => item.question && item.answer)
    .map((item) => ({
      id: item.coin_faq_uuid,
      question: item.question,
      answer: item.answer,
    }));

  if (faqList.length === 0) return null;

  return (
    <section className="w-full bg-background px-4 py-10" id="faq">
      <div className="mx-auto w-full max-w-[862px]">
        <Faq
          list={faqList}
          dictionary={dictionary}
          analyticsId="landing-markets-faq"
        />
      </div>
    </section>
  );
};

export default MarketsFaq;
