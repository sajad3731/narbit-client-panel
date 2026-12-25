import { type Dictionary } from "@narbit/i18n";
import Faq from "../../_components/faq";
import { faqData } from "./constants";

interface FaqProps {
  dictionary: Dictionary;
  //   lang: string;
}

const ApplicationFaq = ({ dictionary }: FaqProps) => {
  return (
    <section className="w-full bg-background px-4 py-10" id="faq">
      <div
        className={`mx-auto ${faqData.length > 4 ? "max-w-[860px]" : "max-w-[420px]"} w-full`}
      >
        <Faq
          list={faqData}
          dictionary={dictionary}
          analyticsId="landing-application-faq"
        />
      </div>
    </section>
  );
};

export default ApplicationFaq;
