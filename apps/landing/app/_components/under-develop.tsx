import { ThemedImage } from "./themed-image";
import type { Dictionary } from "@narbit/i18n";

export function UnderDevelop({ dictionary }: { dictionary: Dictionary }) {
  const alt = dictionary.alt as Record<string, string> | undefined;
  const underDevelopment = dictionary.underDevelopment as
    | Record<string, string>
    | undefined;

  return (
    <div className="mx-auto -mt-20 flex min-h-dvh max-w-5xl flex-col-reverse items-center justify-center gap-10 px-4 text-center md:flex-row md:justify-between">
      <div className="flex w-full flex-col items-center space-y-4 md:items-start">
        <h1 className="mb-4 text-3xl font-bold text-foreground md:ltr:text-left md:rtl:text-right">
          {underDevelopment?.title}
        </h1>
        <p className="mb-8 text-sm font-medium text-foreground md:ltr:text-left md:rtl:text-right">
          {underDevelopment?.description}
        </p>
      </div>
      <ThemedImage
        src="/assets/images/errors/under-develop.webp"
        alt={alt?.underDevelop || "Under Develop"}
        width={440}
        height={280}
        className="object-cover"
        priority
      />
    </div>
  );
}
