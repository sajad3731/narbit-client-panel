import { type Dictionary } from "@narbit/i18n";
import Faq from "@/app/_components/faq";
import { getCategoryFaqs } from "@/lib/content/category";

interface FaqProps {
  dictionary: Dictionary;
  category: string;
}

/** Server-rendered so the questions and answers reach the HTML — and so the
 * page's FAQPage JSON-LD describes content that is actually on the page. */
const MarketCategoryFaq = async ({ dictionary, category }: FaqProps) => {
  const faqs = await getCategoryFaqs(category);

  const faqList = faqs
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
          analyticsId="landing-market-category-faq"
        />
      </div>
    </section>
  );
};

export default MarketCategoryFaq;
