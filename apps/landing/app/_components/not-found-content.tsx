"use client";

import Link from "next/link";
import { House } from "lucide-react";
import { Button } from "@narbit/uikit";
import { useLanguage } from "@narbit/i18n";
import { ThemedImage } from "./themed-image";

/**
 * 404 body. Client-side so it can read strings from the LanguageProvider
 * without the server component that renders it touching dynamic APIs.
 */
export function NotFoundContent() {
  const { t } = useLanguage();

  return (
    <div className="mx-auto -mt-20 flex min-h-dvh max-w-5xl flex-col-reverse items-center justify-center gap-10 px-4 text-center md:flex-row md:justify-between">
      <div className="flex w-full flex-col items-center space-y-4 md:items-start">
        <h1 className="mb-4 text-3xl font-bold text-foreground md:ltr:text-left md:rtl:text-right">
          {t("errors.notFoundTitle")}
        </h1>
        <p className="mb-8 text-sm font-medium text-foreground md:ltr:text-left md:rtl:text-right">
          {t("errors.notFoundDescription")}
        </p>
        <Button size="lg" asChild>
          <Link
            href="/"
            data-attr="landing-not-found-link-go-to-home"
            id="landing-not-found-link-go-to-home"
          >
            <House className="h-4 w-4" />
            {t("errors.backToHome")}
          </Link>
        </Button>
      </div>
      <ThemedImage
        src="/assets/images/errors/not-found.webp"
        alt={t("alt.narbitLogo")}
        width={440}
        height={280}
        className="object-cover"
        priority
      />
    </div>
  );
}
