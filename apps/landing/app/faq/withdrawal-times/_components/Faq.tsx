import { type Dictionary } from "@narbit/i18n";
import Faq from "../../../_components/faq";
import { faqData } from "./constants";

interface FaqProps {
  dictionary: Dictionary;
}

const WithdrawalTimesFaq = ({ dictionary }: FaqProps) => {
  return (
    <section className="w-full bg-background px-4 pb-10 md:pb-16" id="faq">
      <div className="mx-auto w-full max-w-[1072px]">
        <Faq
          list={faqData}
          dictionary={dictionary}
          analyticsId="landing-withdrawal-times-faq"
        />
      </div>
    </section>
  );
};

export default WithdrawalTimesFaq;
