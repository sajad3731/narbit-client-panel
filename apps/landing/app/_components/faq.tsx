import { type Dictionary } from "@narbit/i18n";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Skeleton,
} from "@narbit/uikit";

interface FaqProps {
  dictionary: Dictionary;
  list: { question: string; answer: string; id: string }[];
  isLoading?: boolean;
  /**
   * Analytics id stem for the page this FAQ sits on (e.g. "landing-home-faq").
   * Each question derives its id from it — see docs/ANALYTICS_IDS.md §4.
   */
  analyticsId?: string;
}

const Faq = ({
  list,
  dictionary,
  isLoading = false,
  analyticsId,
}: FaqProps) => {
  const isMultiColumn = list.length > 4;

  const t = dictionary.general as {
    faq: string;
  };

  return (
    <div className="w-full">
      <h2 className="mb-2 text-base font-bold text-foreground">{t?.faq}</h2>
      {isLoading ? (
        <Loading />
      ) : (
        <>
          {/*
            Radix unmounts collapsed answers so the panel can animate. Keep a
            visually hidden copy in the HTML so FAQPage JSON-LD still matches
            content that is actually on the page.
          */}
          <div className="sr-only">
            {list.map((item) => (
              <div key={`seo-${item.id}`}>
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
              </div>
            ))}
          </div>
          <Accordion type="single" collapsible className="w-full">
            <div
              className={`mt-2 grid w-full gap-2 ${isMultiColumn ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"}`}
            >
              {list.map((item) => (
                <div key={item.id}>
                  <AccordionItem
                    value={item.id}
                    className="rounded-lg border-none bg-primary-foreground px-4"
                  >
                    <AccordionTrigger
                      style={{ textDecoration: "none" }}
                      data-attr={
                        analyticsId
                          ? `${analyticsId}-question-expand-answer`
                          : undefined
                      }
                      id={
                        analyticsId
                          ? `${analyticsId}-question-expand-answer-${item.id}`
                          : undefined
                      }
                      data-ph-capture-attribute-question={item.id}
                    >
                      <h3
                        className="text-xs font-bold text-foreground!"
                        style={{ textDecoration: "none" }}
                      >
                        {item.question}
                      </h3>
                    </AccordionTrigger>
                    <AccordionContent>
                      <p className="text-start text-xs font-medium text-muted-foreground">
                        {item.answer}
                      </p>
                    </AccordionContent>
                  </AccordionItem>
                </div>
              ))}
            </div>
          </Accordion>
        </>
      )}
    </div>
  );
};

export default Faq;

const Loading = () => {
  return (
    <div className="w-full">
      <div className={`mt-2 grid w-full grid-cols-1 gap-2 md:grid-cols-2`}>
        {[1, 2, 3, 4, 5].map((item) => (
          <Skeleton key={item} className="h-12 w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
};
