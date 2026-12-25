import { type Dictionary } from "@narbit/i18n";
import Faq from "@/app/_components/faq";
import { getCoinPage } from "@/lib/content/coin";

interface FaqProps {
  dictionary: Dictionary;
  code: string;
}

/**
 * Coin FAQ, server-rendered.
 *
 * Was a client component, so the questions and answers existed only after
 * hydration — while the page's `FAQPage` JSON-LD advertised them regardless.
 * Google requires structured data to match content that is actually on the
 * page, so the two have to come from the same server fetch.
 */
const CoinFaq = async ({ dictionary, code }: FaqProps) => {
  const coin = await getCoinPage(code);

  const faqList = (coin?.faqs ?? [])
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
          analyticsId="landing-coin-faq"
        />
      </div>
    </section>
  );
};

export default CoinFaq;
