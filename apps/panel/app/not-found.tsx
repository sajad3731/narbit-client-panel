import Link from "next/link";
import { Button } from "@narbit/uikit";
import { ThemedImage } from "./_components/themed-image";
import { House } from "lucide-react";

export default async function NotFound() {
  return (
    <div className="mx-auto -mt-20 flex min-h-dvh max-w-5xl flex-col-reverse items-center justify-center gap-10 px-4 text-center md:flex-row md:justify-between">
      <div className="flex w-full flex-col items-center space-y-4 md:items-start">
        <h1 className="mb-4 text-3xl font-bold text-foreground md:ltr:text-left md:rtl:text-right">
          خطای 404
        </h1>
        <p className="mb-8 text-sm font-medium text-foreground md:ltr:text-left md:rtl:text-right">
          صفحه مورد نظر پیدا نشد. دوباره از خانه شروع کنید.
        </p>
        <Button size="lg" asChild>
          <Link
            href="/"
            data-attr="error-not-found-link-go-to-dashboard"
            id="error-not-found-link-go-to-dashboard"
          >
            <House className="h-4 w-4" />
            بازگشت به صفحه اصلی
          </Link>
        </Button>
      </div>
      <ThemedImage
        src="/assets/images/errors/not-found.webp"
        alt="Not Found"
        width={440}
        height={280}
        className="object-cover"
        priority
      />
    </div>
  );
}
