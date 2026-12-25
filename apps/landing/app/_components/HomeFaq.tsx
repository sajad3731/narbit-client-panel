import { type Dictionary } from "@narbit/i18n";
import Faq from "./faq";
import { homeFaqData } from "./constants";

interface FaqProps {
  dictionary: Dictionary;
  //   lang: string;
}

const HomeFaq = ({ dictionary }: FaqProps) => {
  return (
    <section className="w-full bg-background px-4 py-10" id="faq">
      <div className="mx-auto w-full max-w-[862px]">
        <Faq
          list={homeFaqData}
          dictionary={dictionary}
          analyticsId="landing-home-faq"
        />
      </div>
    </section>
  );
};

export default HomeFaq;
