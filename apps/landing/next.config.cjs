/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === "production";

const nextConfig = {
  output: "standalone",
  // Next 16.3 Instant Navigations. `cacheComponents` builds a static shell per
  // route and streams the rest through Suspense; `partialPrefetching` makes a
  // <Link> fetch that shell (shared across every link to the same route)
  // before the click. Both are slated to become defaults in a future major.
  cacheComponents: true,
  partialPrefetching: true,
  transpilePackages: [
    "@narbit/uikit",
    "@narbit/data",
    "@narbit/utils",
    "@narbit/i18n",
  ],
  compress: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "assets.example.com",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "assets.example.com",
        pathname: "**",
      },
      // Coin logos on /faq/crypto-fees.
      {
        protocol: "https",
        hostname: "api.wallex.ir",
        pathname: "/coins/**",
      },
    ],
    formats: ["image/avif", "image/webp"],
    // Cap at 1920 — landing heroes are already ≤1920 after asset optimization.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    qualities: [60, 75, 80, 90],
    // Match panel: long-lived optimized image cache (was 60s).
    minimumCacheTTL: 60 * 60 * 24 * 30,
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  experimental: {
    optimizeCss: true,
    optimizePackageImports: [
      "@narbit/i18n",
      "@narbit/uikit",
      "lucide-react",
      "recharts",
    ],
  },
  turbopack: {},
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? { exclude: ["error", "warn"] }
        : false,
  },
  // /withdrawal-times shipped at the root before moving under /faq; keep
  // links and any indexed URL working.
  async redirects() {
    return [
      {
        source: "/withdrawal-times",
        destination: "/faq/withdrawal-times",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-DNS-Prefetch-Control", value: "on" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Referrer-Policy",
            value: "origin-when-cross-origin",
          },
        ],
      },
      {
        source: "/assets/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      // Prod: long-cache hashed assets. Dev: do NOT set Cache-Control — Next
      // chunk names are stable (no content hash), so immutable caching serves
      // stale JS after rebuilds and breaks the client (React undefined in
      // layout-router → Class extends / Lazy element errors).
      ...(isProd
        ? [
            {
              source: "/_next/static/:path*",
              headers: [
                {
                  key: "Cache-Control",
                  value: "public, max-age=31536000, immutable",
                },
              ],
            },
          ]
        : []),
      {
        source: "/_next/image",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;

// Portfolio demo: no image optimizer on the free Worker.
if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
  nextConfig.images = { ...nextConfig.images, unoptimized: true };
  // vinext rewrites these barrel imports wrongly in production builds.
  delete nextConfig.experimental.optimizePackageImports;
}
