import { Button, cn } from "@narbit/uikit";
import { Check, ShieldCheck, X } from "lucide-react";
import Link from "next/link";
import { panelUrl } from "@/lib/utils/panel-links";
import { verificationLevels } from "./constants";

const LimitsSection = () => {
  return (
    <section className="w-full bg-background px-4 pb-10 md:pb-16" id="limits">
      <div className="mx-auto w-full max-w-[1072px]">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-orange-600" />
          <h2 className="text-xl font-bold text-foreground">
            حداکثر واریز و برداشت در هر سطح احراز هویت
          </h2>
        </div>
        <p className="mt-2 text-sm font-medium text-muted-foreground">
          سقف واریز و برداشت رمزارز و تومان با ارتقای سطح احراز هویت افزایش پیدا
          می‌کند.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {verificationLevels.map(({ id, title, features }) => (
            <div
              key={id}
              className="flex flex-col rounded-2xl border bg-card p-4"
            >
              <h3 className="text-sm font-bold text-foreground">{title}</h3>
              <ul className="mt-4 flex flex-col gap-2.5">
                {features.map(({ text, allowed }) => (
                  <li key={text} className="flex items-start gap-2">
                    <span
                      className={cn(
                        "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
                        allowed
                          ? "bg-green-500/15 text-green-600"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {allowed ? (
                        <Check className="h-3 w-3" strokeWidth={3} />
                      ) : (
                        <X className="h-3 w-3" strokeWidth={3} />
                      )}
                    </span>
                    <span
                      className={cn(
                        "text-xs leading-5 font-medium",
                        allowed ? "text-foreground" : "text-muted-foreground"
                      )}
                    >
                      {text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-2xl bg-orange-500/10 p-4 md:flex-row md:items-center md:p-5">
          <p className="text-sm leading-7 font-medium text-foreground">
            برای افزایش سقف واریز و برداشت، سطح احراز هویت خود را در پنل ناربیت
            ارتقا دهید.
          </p>
          <Button size="sm" asChild>
            <Link
              href={panelUrl(
                `/signin?redirect=${encodeURIComponent("/verification")}`
              )}
              data-attr="landing-crypto-fees-limits-cta-link-go-to-verification"
              id="landing-crypto-fees-limits-cta-link-go-to-verification"
            >
              ارتقای احراز هویت
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default LimitsSection;
