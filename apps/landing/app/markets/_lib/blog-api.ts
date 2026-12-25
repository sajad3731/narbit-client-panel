import { cacheLife } from "next/cache";

import { IS_DEMO } from "@narbit/data/demo";

const WP_API = "https://blog.example.com/wp-json/wp/v2";
const FETCH_TIMEOUT_MS = 5000;

export interface WpPost {
  id: number;
  slug: string;
  link: string;
  date: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  featured_media: number;
  _embedded?: {
    "wp:featuredmedia"?: Array<{
      source_url: string;
      alt_text: string;
    }>;
  };
}

const DEMO_POSTS = [
  "راهنمای خرید اولین بیت‌کوین",
  "تفاوت کیف پول سرد و گرم",
  "استیبل‌کوین چیست؟",
  "چطور امنیت حساب را بالا ببریم",
];

async function fetchLatestPosts(count: number): Promise<WpPost[]> {
  if (IS_DEMO) {
    return DEMO_POSTS.slice(0, count).map((title, i) => ({
      id: i + 1,
      slug: `demo-post-${i + 1}`,
      link: "#",
      date: new Date(Date.UTC(2026, 10, 20 - i * 6)).toISOString(),
      title: { rendered: title },
      excerpt: { rendered: "<p>این متن نمونه است و فقط برای نمایش ظاهر سایت در نسخه آزمایشی استفاده می‌شود.</p>" },
      featured_media: 0,
    }));
  }
  const res = await fetch(
    `${WP_API}/posts?per_page=${count}&_embed=wp:featuredmedia`,
    { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) }
  );
  if (!res.ok) {
    throw new Error(`Failed to fetch blog posts (status ${res.status})`);
  }
  return (await res.json()) as WpPost[];
}

// Errors are intentionally thrown here (not swallowed): a failed call is not
// cached, so a temporary WordPress outage won't be stored for hours.
// Handle failures at the call site (see getBlogPostsSafe below).
export async function getBlogPosts(count = 4): Promise<WpPost[]> {
  "use cache";
  cacheLife("hours");

  try {
    return await fetchLatestPosts(count);
  } catch (error) {
    console.error("[blog] could not load posts:", error);
    cacheLife("minutes");
    return [];
  }
}
