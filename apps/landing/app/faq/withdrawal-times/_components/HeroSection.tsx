import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@narbit/uikit";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { NextCycleCard } from "./NextCycleCard";

interface HeroSectionProps {
  breadcrumb: { item1: string; item2: string };
}

const HeroSection = ({ breadcrumb }: HeroSectionProps) => {
  return (
    <section className="relative w-full overflow-hidden bg-background px-4 pt-[102px] pb-10 md:pt-[140px] md:pb-16">
      <div className="pointer-events-none absolute top-0 left-1/2 h-[420px] w-[900px] -translate-x-1/2 rounded-full bg-orange-500/10 blur-[120px]" />
      <div className="relative mx-auto grid w-full max-w-[1072px] items-center gap-8 md:grid-cols-[1fr_380px] md:gap-12">
        <div>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link
                    className="text-xs text-muted-foreground"
                    href={`/`}
                    data-attr="landing-withdrawal-times-breadcrumb-link-go-to-home"
                    id="landing-withdrawal-times-breadcrumb-link-go-to-home"
                  >
                    {breadcrumb.item1}
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator>
                <ChevronLeft className="mx-1 h-4 w-4" />
              </BreadcrumbSeparator>
              <BreadcrumbItem>
                <BreadcrumbPage className="text-xs text-foreground">
                  {breadcrumb.item2}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <span className="mt-8 inline-flex items-center rounded-full bg-orange-500/10 px-3 py-1 text-xs font-bold text-orange-600">
            برداشت تومانی
          </span>
          <h1 className="mt-3 text-2xl leading-tight font-bold text-foreground md:text-4xl">
            زمان واریز برداشت تومانی؛{" "}
            <span className="block text-muted-foreground">
              پول کِی به حساب می‌نشیند؟
            </span>
          </h1>
          <p className="mt-4 max-w-[520px] text-sm leading-7 font-medium text-muted-foreground md:text-base md:leading-8">
            اگر حسابتان در بانک صادرات باشد، برداشت تومانی آنی واریز می‌شود.
            برای بانک‌های دیگر، مبلغ از طریق پایا در اولین سیکل بعدی به حسابتان
            می‌نشیند. ساعت واریز پایا و زمان تقریبی رسیدن پول را در ادامه
            ببینید.
          </p>
        </div>
        <NextCycleCard />
      </div>
    </section>
  );
};

export default HeroSection;
