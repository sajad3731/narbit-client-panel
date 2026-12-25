import { Button } from "@narbit/uikit";
import Link from "next/link";
import React from "react";
import { ThemedImage } from "../../_components/themed-image";

const BusinessPartnershipHeroSection = () => {
  return (
    <div className="w-full overflow-hidden bg-background pt-[90px] pb-10 md:pt-[120px] lg:pb-20">
      <div className="relative mx-auto flex w-full flex-col items-center justify-between gap-y-6 overflow-hidden rounded-3xl px-4 lg:h-[490px] lg:max-w-[1072px] lg:flex-row lg:bg-primary-foreground lg:px-[72px]">
        <ThemedImage
          src={
            "/assets/images/business-partnership/business-partnership-hero-mobile.webp"
          }
          height={260}
          width={343}
          alt="business-partnership-hero-mobile"
          className="w-full lg:hidden"
          quality={100}
        />
        <div>
          <h1 className="text-2xl font-bold text-foreground lg:text-3xl">
            راهکار مالی سازمان شما
          </h1>
          <p className="mt-4 text-sm font-normal text-muted-foreground lg:mt-2 lg:max-w-[360px] lg:font-medium lg:text-foreground">
            اگر کسب و کار شما به دنبال راه حلی برای معاملات و مدیریت مالی با
            کمترین کارمزد در سطح کلان است، ناربیت برای شماست!
          </p>
          <Link
            href={"#Partnership-from"}
            className="mt-4 inline-block w-full lg:mt-10 lg:w-fit"
            data-attr="landing-business-hero-cta-link-go-to-partnership-form"
            id="landing-business-hero-cta-link-go-to-partnership-form"
          >
            <Button size={"lg"} className="w-full">
              درخواست حساب سازمانی
            </Button>
          </Link>
        </div>

        <ThemedImage
          src={
            "/assets/images/business-partnership/business-partnership-hero.webp"
          }
          height={418}
          width={760}
          alt="business-partnership-hero"
          className="absolute bottom-0 left-0 hidden h-[418px] w-[760px] lg:block"
          quality={100}
        />
      </div>
    </div>
  );
};

export default BusinessPartnershipHeroSection;
