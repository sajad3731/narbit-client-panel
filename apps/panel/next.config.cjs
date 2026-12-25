/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  // Next 16.3 Instant Navigations. `cacheComponents` builds a static shell per
  // route and streams the rest through Suspense; `partialPrefetching` makes a
  // <Link> fetch that shell (shared across every link to the same route)
  // before the click. Panel routes are session-gated, so most of their content
  // arrives via `use cache: private` + Suspense rather than the server cache.
  cacheComponents: true,
  partialPrefetching: true,
  // Allow LAN access in dev (e.g. phone / another machine on the network).
  transpilePackages: [
    "@narbit/uikit",
    "@narbit/data",
    "@narbit/utils",
    "@narbit/i18n",
    "@narbit/liveness-core",
  ],
  experimental: {
    optimizePackageImports: ["lucide-react", "recharts"],
    // With NARBIT_AUTH_MODE=cookie, `proxy.ts` rewrites every `/api/v*` call to
    // the backend, so request bodies pass through the proxy. Its default 10MB
    // cap would truncate KYC liveness videos; the timeout covers slow mobile
    // uploads on the rewritten request.
    proxyClientMaxBodySize: "100mb",
    proxyTimeout: 120_000,
    // Instant-navigation validation is opt-in for panel.
    //
    // Every panel route sits under <AuthGuard>, which returns its fallback
    // while `isInitialized` is false. That is the auth store's initial state,
    // so during *server* render the guard always takes the fallback branch and
    // `children` never mount — regardless of whether the visitor is signed in.
    // Validation therefore reports "segment was dropped from rendering" for
    // essentially every segment, which is noise rather than signal.
    //
    // Mounting children earlier is not an option: AuthGuard holds them back on
    // purpose because dashboard islands fire authenticated queries before the
    // access-token getter is wired, get a 401, and log the user out.
    //
    // With 'manual-warning', only segments that explicitly `export const
    // instant = true` are validated — so a route can opt in once its data
    // access has actually been converted. Landing keeps the default ('warning')
    // because its content is public and genuinely prerenders.
    instantInsights: {
      validationLevel: "manual-warning",
    },
  },
  images: {
    // Prefer modern formats; AVIF first when the browser supports it.
    formats: ["image/avif", "image/webp"],
    // Drop 2048/3840 — panel UI rarely needs >1920px optimizer variants.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // Allowlisted qualities (Next 16); default Image quality stays 75.
    qualities: [60, 75, 80, 90],
    // Browser cache for optimized remote logos/banners (Arvan origin TTL is infra).
    minimumCacheTTL: 60 * 60 * 24 * 30,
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
      // Path-style URLs, as a locally run backend emits them: the bucket is
      // the first path segment rather than part of the hostname.
      {
        protocol: "https",
        hostname: "example.com",
        pathname: "/narbit-kyc/**",
      },
    ],
  },
  turbopack: {},
  // History list state lives in the query string of `/history` (see
  // app/(dashboard)/history/_lib/search-params.ts). The old per-category
  // routes stay reachable for bookmarks and native-app deep links; Next keeps
  // their original query (filters) when redirecting. These run before the
  // filesystem, so `/history/trade/all` never falls into `trade/[uuid]`.
  async redirects() {
    return [
      {
        source: "/history/:type(trade|deposit|withdraw)",
        destination: "/history?type=:type",
        permanent: false,
      },
      {
        source: "/history/trade/:category(all|buy|sell|manual)",
        destination: "/history?type=trade&category=:category",
        permanent: false,
      },
      {
        source: "/history/deposit/:category(fiat|crypto|internal)",
        destination: "/history?type=deposit&category=:category",
        permanent: false,
      },
      {
        source: "/history/withdraw/:category(fiat|crypto)",
        destination: "/history?type=withdraw&category=:category",
        permanent: false,
      },
      {
        source: "/trade/history",
        destination: "/history",
        permanent: false,
      },
    ];
  },
  async headers() {
    const isProd = process.env.NODE_ENV === "production";
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-DNS-Prefetch-Control", value: "on" },
          // No X-Frame-Options: it can only say SAMEORIGIN, and the admin
          // panel must frame the panel for the announcement position picker.
          // Framing is restricted by CSP `frame-ancestors` instead, set per
          // document in proxy.ts (see `frameAncestors` in lib/security/csp.ts).
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Referrer-Policy",
            value: "origin-when-cross-origin",
          },
          {
            // Pins the permission policy for the whole origin.
            //
            // NOTE: as of this writing production sends NO Permissions-Policy
            // at all (verified against example.com — Arvan injects
            // CSP/HSTS/X-XSS-Protection but nothing here), so browsers fall back
            // to their default allowlist, which is already `self` for camera and
            // microphone. This header is therefore insurance, not a fix for a
            // current denial: it stops a future edge-config change from silently
            // killing KYC and the QR scanner, and it locks the unused
            // high-risk features off.
            //
            // `(self)` = same-origin top-level only. Cross-origin iframes are
            // excluded, which is what we want: the only iframe in the app is the
            // Spline banner on the auth pages, and it needs none of these.
            key: "Permissions-Policy",
            value: [
              // QR scanner (crypto withdraw), KYC national-card capture, liveness.
              "camera=(self)",
              // Liveness requests `audio: true` alongside video
              // (libs/liveness-core/vendor/alpha-liveness-sdk/utils/mediaUtils.js).
              // Denying mic here would fail the whole getUserMedia call and take
              // the camera down with it.
              "microphone=(self)",
              "clipboard-read=(self)",
              "clipboard-write=(self)",
              // navigator.share — used by the crypto-flow and referral surfaces.
              "web-share=(self)",
              "fullscreen=(self)",
              // Unused and high-risk: keep them off everywhere.
              "geolocation=()",
              "payment=()",
              "usb=()",
              "serial=()",
              "bluetooth=()",
              "hid=()",
              "midi=()",
              "display-capture=()",
              "idle-detection=()",
              "local-fonts=()",
            ].join(", "),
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
      {
        // The service worker script must never be cached by a browser or CDN.
        //
        // PWA update detection works by `registration.update()` re-fetching
        // this file and diffing the bytes against the installed worker. The
        // bytes change every release because scripts/build-sw.mjs stamps the
        // build version into it. If anything in front of the app serves a
        // cached copy, that diff is always empty, no update is ever detected,
        // and clients silently pin themselves to an old build — with no error
        // anywhere. Verify this header survives the Arvan CDN after deploy.
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          { key: "Service-Worker-Allowed", value: "/" },
          {
            key: "Content-Type",
            value: "application/javascript; charset=utf-8",
          },
        ],
      },
      {
        // Short cache: the manifest changes rarely, but an installed PWA reads
        // it to pick up renamed icons and shortcuts, so it must not be immutable.
        source: "/manifest.webmanifest",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600" }],
      },
      // Prod: long-cache hashed assets. Dev: do NOT set Cache-Control — Next
      // warns custom headers on `/_next/static` break HMR and can remount
      // routes (e.g. /wallet) in a full-reload loop.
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
        // Next image optimizer output — long cache for remote logos/banners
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

// Portfolio demo: no image optimizer on the free Worker; vinext rewrites these
// barrel imports wrongly in production builds.
if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
  nextConfig.images = { ...nextConfig.images, unoptimized: true };
  delete nextConfig.experimental.optimizePackageImports;
  delete nextConfig.experimental.proxyClientMaxBodySize;
  delete nextConfig.experimental.proxyTimeout;
}
