import type { Metadata } from "next";
import { getDictionary } from "../i18n";
import { NotFoundContent } from "./_components/not-found-content";

/**
 * This deliberately does NOT read `cookies()`. `not-found.tsx` is part of the
 * render tree of every route, so a dynamic API here would opt the whole app
 * out of static rendering.
 */
export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  const errors = dict.errors as Record<string, string> | undefined;
  const app = dict.app as Record<string, string> | undefined;

  return {
    title: `${errors?.notFound || "Page not found"} | ${app?.name || "Narbit"}`,
    description:
      errors?.notFound || "The page you are looking for could not be found.",
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default function NotFound() {
  return <NotFoundContent />;
}
