import { type Dictionary } from "@narbit/i18n";
import Faq from "../../../_components/faq";

interface FaqProps {
  dictionary: Dictionary;
  /** General questions plus the per-coin fee questions built from the table. */
  list: { question: string; answer: string; id: string }[];
}

const CryptoFeesFaq = ({ dictionary, list }: FaqProps) => {
  return (
    <section className="w-full bg-background px-4 pb-10 md:pb-16" id="faq">
      <div className="mx-auto w-full max-w-[1072px]">
        <Faq
          list={list}
          dictionary={dictionary}
          analyticsId="landing-crypto-fees-faq"
        />
      </div>
    </section>
  );
};

export default CryptoFeesFaq;
