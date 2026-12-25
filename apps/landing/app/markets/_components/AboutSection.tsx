import { type Dictionary } from "@narbit/i18n";
import React from "react";
import { AboutComponent } from "./AboutComponent";
import { MarketAboutContentFa } from "./constants";

interface AboutSectionProps {
  dictionary: Dictionary;
  // lang: Locale;
}

const AboutSection = ({ dictionary }: AboutSectionProps) => {
  // const isRtl = lang === "fa";
  return (
    <div className="w-full">
      <AboutComponent
        dictionary={dictionary}
        htmlContent={MarketAboutContentFa}
      />
    </div>
  );
};

export default AboutSection;
