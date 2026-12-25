"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@narbit/uikit";
import {
  ChevronLeft,
  Globe,
  Layers,
  Lock,
  ShieldCheck,
  Snowflake,
  Wallet,
} from "lucide-react";
import { decimalize } from "@narbit/utils";
import { useCardProducts, type CardProduct } from "@narbit/data/card";
import { CardVisual, faceFromProduct } from "./card-visual";
import { ProductPicker } from "./product-picker";
import { formatUsd, formatUsdt } from "../_lib/format";

const BENEFITS = [
  {
    icon: Layers,
    title: "۶ نوع کارت",
    text: "ویزا و مسترکارت، برای هر نیاز یک کارت.",
  },
  {
    icon: Wallet,
    title: "شارژ با تتر",
    text: "از موجودی USDT کیف پول ناربیت، در چند ثانیه.",
  },
  {
    icon: Globe,
    title: "پرداخت جهانی",
    text: "اشتراک‌ها، تبلیغات و خرید از فروشگاه‌های آنلاین.",
  },
  {
    icon: Snowflake,
    title: "کنترل کامل",
    text: "مسدود و فعال‌کردن هر کارت با یک لمس.",
  },
] as const;

/** Three products fanned behind each other in the hero. */
const HERO_STACK = ["mc-world", "visa-platinum", "visa-business"];

function HeroStack({ products }: { products: CardProduct[] | undefined }) {
  const stack = HERO_STACK.map((id) => products?.find((p) => p.id === id));
  return (
    <div className="relative mx-auto aspect-[1.35] w-full max-w-[420px]">
      <div
        aria-hidden
        className="absolute inset-x-8 bottom-0 h-24 rounded-full bg-orange-500/30 blur-3xl"
      />
      {stack.map((p, i) => (
        <div
          key={HERO_STACK[i]}
          className="absolute inset-x-0 mx-auto w-[86%] transition-transform duration-500"
          style={{
            top: `${i * 12}%`,
            transform: `rotate(${(i - 2) * 5}deg) translateX(${(i - 2) * 4}%)`,
            zIndex: i,
          }}
        >
          <CardVisual
            face={p ? faceFromProduct(p) : null}
            interactive={i === 2}
            float={i === 2}
          />
        </div>
      ))}
    </div>
  );
}

interface CardIntroProps {
  kycEligible: boolean;
}

export function CardIntro({ kycEligible }: CardIntroProps) {
  const router = useRouter();
  const productsQ = useCardProducts();
  const products = productsQ.data;

  const minIssueFee = products?.length
    ? products.reduce(
        (min, p) => (decimalize(p.issueFeeUsdt).lt(min) ? p.issueFeeUsdt : min),
        products[0].issueFeeUsdt
      )
    : null;
  const maxPerTx = products?.length
    ? products.reduce(
        (max, p) =>
          decimalize(p.limits.perTransactionUsd).gt(max)
            ? p.limits.perTransactionUsd
            : max,
        "0"
      )
    : null;

  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 pt-4 pb-32 lg:mt-8 lg:pb-10">
      <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Visual first on mobile so the product is seen before the pitch */}
        <div className="lg:order-2">
          <HeroStack products={products} />
        </div>

        <div className="flex flex-col gap-6 lg:order-1">
          <div className="flex flex-col gap-3">
            <span className="w-fit rounded-full bg-orange-500/10 px-3 py-1 text-xs font-bold text-orange-600">
              جدید در ناربیت
            </span>
            <h1 className="text-2xl leading-tight font-black tracking-tight text-foreground lg:text-4xl">
              کارت‌های مجازی ویزا و مسترکارت،
              <br />
              شارژ با تتر
            </h1>
            <p className="max-w-[460px] text-sm leading-7 text-muted-foreground">
              کارت مناسب کارتان را انتخاب کنید، از کیف پول تتر شارژش کنید و هر
              جای دنیا آنلاین پرداخت کنید. از هر نوع کارت یکی می‌توانید داشته
              باشید.
            </p>
          </div>

          <ul className="grid grid-cols-2 gap-3">
            {BENEFITS.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="flex flex-col gap-2 rounded-2xl bg-primary-foreground p-4 lg:bg-background"
              >
                <Icon className="size-5 text-orange-600" strokeWidth={1.5} />
                <span className="text-sm font-bold text-foreground">
                  {title}
                </span>
                <span className="text-xs leading-5 text-muted-foreground">
                  {text}
                </span>
              </li>
            ))}
          </ul>

          {minIssueFee && maxPerTx && (
            <p className="text-xs text-muted-foreground">
              صدور از{" "}
              <span dir="ltr" className="font-bold text-foreground">
                {formatUsdt(minIssueFee)} USDT
              </span>
              ، کارمزد شارژ ۱٪، سقف هر تراکنش تا{" "}
              <span dir="ltr" className="font-bold text-foreground">
                ${formatUsd(maxPerTx)}
              </span>
            </p>
          )}
        </div>
      </div>

      <section
        className="mt-10 flex flex-col gap-4"
        aria-labelledby="card-lineup"
      >
        <div className="flex items-end justify-between">
          <h2 id="card-lineup" className="text-lg font-bold text-foreground">
            کارت‌ها را مقایسه کنید
          </h2>
          <span className="text-xs text-muted-foreground">
            روی هر کارت بزنید تا صادرش کنید
          </span>
        </div>
        <ProductPicker
          products={products}
          isLoading={productsQ.isLoading}
          layout="rail"
          onSelect={(id) =>
            router.push(
              kycEligible
                ? `/card/issue?product=${id}`
                : "/verification/level1/onboarding"
            )
          }
        />
      </section>

      {/* Sticky CTA on mobile, inline on desktop */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border/60 bg-background/90 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur md:static md:mt-8 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
        {kycEligible ? (
          <Button
            asChild
            size="lg"
            className="h-12 w-full gap-1 md:w-auto md:px-10"
          >
            <Link
              href="/card/issue"
              id="card-intro-cta-issue"
              data-attr="card-intro-cta-issue"
            >
              انتخاب و صدور کارت
              <ChevronLeft className="size-4" />
            </Link>
          </Button>
        ) : (
          <div className="flex flex-col gap-3 rounded-2xl bg-amber-500/10 p-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-2">
              <ShieldCheck
                className="mt-0.5 size-5 shrink-0 text-amber-600"
                strokeWidth={1.5}
              />
              <p className="text-xs leading-5 text-foreground">
                برای صدور کارت، احراز هویت سطح یک لازم است.
              </p>
            </div>
            <Button asChild size="lg" className="h-11 shrink-0 gap-1">
              <Link
                href="/verification/level1/onboarding"
                id="card-intro-cta-kyc"
              >
                شروع احراز هویت
                <ChevronLeft className="size-4" />
              </Link>
            </Button>
          </div>
        )}
        <p className="mt-2 flex items-center justify-center gap-1 text-[11px] text-muted-foreground md:justify-start">
          <Lock className="size-3" />
          مجهز به 3D Secure و تأیید دومرحله‌ای
        </p>
      </div>
    </div>
  );
}
