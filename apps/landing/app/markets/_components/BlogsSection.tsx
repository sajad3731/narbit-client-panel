import { type Dictionary } from "@narbit/i18n";
import { Button } from "@narbit/uikit";

import { ChevronLeft } from "lucide-react";
import { getBlogPosts } from "../_lib/blog-api";
import { decodeTitle } from "../_lib/decode-title";

interface BlogsSectionProps {
  dictionary: Dictionary;
}

const BlogsSection = async ({ dictionary }: BlogsSectionProps) => {
  const t = dictionary.maretBlogsSection as {
    title: string;
    allButton: string;
  };

  const posts = await getBlogPosts(4);

  // If the blog is unreachable, hide the whole section instead of breaking the page.
  if (posts.length === 0) return null;

  return (
    <section className="w-full bg-primary-foreground py-10 md:px-4">
      <div className="mx-auto w-full max-w-[1040px]">
        <div className="flex w-full items-center justify-between px-4 md:px-0">
          <h2 className="text-base font-bold text-foreground">{t?.title}</h2>
          <a
            href={
              process.env.NEXT_PUBLIC_BLOG_URL ?? "https://narbit-landing-demo.sajad-mahdian.workers.dev/blog"
            }
            target="_blank"
            data-attr="landing-markets-blogs-view-all-link-go-to-blog"
            id="landing-markets-blogs-view-all-link-go-to-blog"
          >
            <Button size={"sm"} variant="outline" className="bg-transparent">
              {t?.allButton}
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </a>
        </div>
        <div className="scroll-hide mt-4 flex w-full items-center gap-x-6 overflow-x-auto">
          {posts.map((item) => (
            <a
              key={item.id}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="w-3/5 shrink-0 first:mr-4 last:ml-4 md:flex-1! md:first:mr-0 md:last:ml-0"
            >
              <div className="relative aspect-[1/0.67] w-full overflow-hidden rounded-lg bg-border">
                {item._embedded?.["wp:featuredmedia"]?.[0] && (
                  // eslint-disable-next-line @next/next/no-img-element -- remote WordPress media of unknown size, host not in remotePatterns
                  <img
                    alt=""
                    src={item._embedded?.["wp:featuredmedia"]?.[0].source_url}
                    className="h-full w-full object-cover object-center"
                  />
                )}
              </div>
              <span className="mt-2 inline-block text-sm font-bold text-foreground">
                {decodeTitle(item.title.rendered)}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BlogsSection;
