/**
 * Narbit panel service worker — SOURCE TEMPLATE.
 *
 * Do not edit `public/sw.js`; it is generated from this file by
 * `scripts/build-sw.mjs` (wired to `prebuild`/`predev`). The generator replaces
 * `__APP_VERSION__` and `__PRECACHE__`, which is what makes the shipped bytes
 * change on every release — that byte change is the ONLY thing that lets
 * `registration.update()` detect a new deploy. See docs/PWA.md.
 *
 * ── Design rule: DENY BY DEFAULT ──────────────────────────────────────────
 * This is a financial panel. The fetch handler must never be a place where
 * "we forgot to exclude X" leaks account data into Cache Storage. So it does
 * not maintain a denylist of things to skip; it maintains an ALLOWLIST of
 * same-origin path prefixes, and returns early for everything else.
 *
 * That inversion is also the only runtime-correct option here: the API origin
 * is injected at runtime as `window.__API_BASE_URL__` (from the non-public
 * `API_URL` env var, so one image serves every environment). The SW cannot
 * know the API host at build time and must never try to.
 */

const VERSION = "__APP_VERSION__";

/**
 * Versioned caches — dropped on activate when VERSION changes.
 * SHELL holds the offline page and its assets; LIVENESS holds the TF.js models,
 * which are versioned because the SDK can ship new weights under the same path.
 */
const SHELL_CACHE = `narbit-shell-${VERSION}`;
const LIVENESS_CACHE = `narbit-liveness-${VERSION}`;

/**
 * Unversioned caches — deliberately SURVIVE activate.
 *
 * IMMUTABLE holds content-hashed URLs (`/_next/static/**`, `/assets/**`), which
 * can never go stale. Keeping the previous build's chunks after a deploy is
 * precisely what stops `ChunkLoadError` in tabs that are still running the old
 * build (see components/errors/is-chunk-load-error.ts). Purging it on activate
 * would reintroduce the bug this worker exists to fix.
 */
const IMMUTABLE_CACHE = "narbit-immutable";
const IMAGES_CACHE = "narbit-images";

/** Every cache this worker owns. Used by the purge/cleanup paths. */
const OWNED_CACHE_PREFIX = "narbit-";

const OFFLINE_URL = "/offline";
const PRECACHE_URLS = __PRECACHE__;

/** Entry caps — Cache Storage has no TTL, so trimming is manual. */
const IMMUTABLE_MAX_ENTRIES = 250;
const IMAGES_MAX_ENTRIES = 120;
const IMAGES_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

/** Served when a navigation fails and even the offline page is missing. */
const FALLBACK_HTML = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>اتصال برقرار نیست</title>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;
font-family:Tahoma,system-ui,sans-serif;background:#fff;color:#242424;text-align:center;padding:24px}
@media(prefers-color-scheme:dark){body{background:#242424;color:#fafafa}}
button{margin-top:16px;padding:10px 24px;border:0;border-radius:10px;background:#242424;color:#fff;font:inherit;cursor:pointer}
@media(prefers-color-scheme:dark){button{background:#fafafa;color:#242424}}</style></head>
<body><div><h1>اتصال اینترنت برقرار نیست</h1>
<p>اتصال خود را بررسی کنید و دوباره تلاش کنید.</p>
<button onclick="location.reload()">تلاش دوباره</button></div></body></html>`;

// ── install ──────────────────────────────────────────────────────────────
//
// No `skipWaiting()` here on purpose. The new worker parks in `waiting` and the
// client shows a toast; the user decides when to reload. On a panel where
// someone may be mid-withdraw, silently swapping the controller and reloading
// is the wrong default. `lib/pwa/use-service-worker.ts` owns the prompt.
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) =>
      // Individually, so one 404 (e.g. a renamed illustration) cannot fail the
      // whole install and leave the app with no offline page at all.
      Promise.all(
        PRECACHE_URLS.map((url) =>
          cache
            .add(new Request(url, { cache: "reload" }))
            .catch((err) => console.warn("[sw] precache skipped", url, err))
        )
      )
    )
  );
});

// ── activate ─────────────────────────────────────────────────────────────
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      if (self.registration.navigationPreload) {
        // Lets the browser start the network request in parallel with SW
        // boot, so the worker does not add latency to navigations.
        await self.registration.navigationPreload.enable();
      }

      const keys = await caches.keys();
      await Promise.all(
        keys.map((key) => {
          if (!key.startsWith(OWNED_CACHE_PREFIX)) return undefined;
          // Unversioned caches are load-bearing across deploys — keep them.
          if (key === IMMUTABLE_CACHE || key === IMAGES_CACHE) return undefined;
          if (key === SHELL_CACHE || key === LIVENESS_CACHE) return undefined;
          return caches.delete(key);
        })
      );

      await self.clients.claim();
    })()
  );
});

// ── messages ─────────────────────────────────────────────────────────────
self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || typeof data !== "object") return;

  switch (data.type) {
    case "SKIP_WAITING":
      self.skipWaiting();
      break;

    case "GET_VERSION":
      event.ports?.[0]?.postMessage({ type: "VERSION", version: VERSION });
      break;

    // Sent on logout. `narbit-images` is the only cache that could plausibly
    // hold anything user-scoped (an optimized remote image behind a signed
    // URL), so logout drops it. Static chunks are not user data and stay.
    case "PURGE_CACHES":
      event.waitUntil(
        (async () => {
          const names = Array.isArray(data.caches)
            ? data.caches
            : [IMAGES_CACHE];
          await Promise.all(names.map((name) => caches.delete(name)));
        })()
      );
      break;

    default:
      break;
  }
});

// ── strategies ───────────────────────────────────────────────────────────

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  // Cache Storage preserves insertion order, so the head is the oldest.
  await Promise.all(
    keys.slice(0, keys.length - maxEntries).map((key) => cache.delete(key))
  );
}

function isExpired(response, maxAgeMs) {
  const dateHeader = response.headers.get("date");
  if (!dateHeader) return false;
  const age = Date.now() - new Date(dateHeader).getTime();
  return Number.isFinite(age) && age > maxAgeMs;
}

/** Cache-first. For content-hashed URLs this is safe forever. */
function cacheFirst(cacheName, maxEntries) {
  return async (request) => {
    const cache = await caches.open(cacheName);
    const hit = await cache.match(request);
    if (hit) return hit;

    const response = await fetch(request);
    // Only store real, complete same-origin responses. `type: 'opaque'` has an
    // unknowable status and would poison the cache with a padded error.
    if (response.ok && response.type === "basic") {
      await cache.put(request, response.clone());
      if (maxEntries) void trimCache(cacheName, maxEntries);
    }
    return response;
  };
}

/** Stale-while-revalidate with an age cap. */
function staleWhileRevalidate(cacheName, maxEntries, maxAgeMs) {
  return async (request) => {
    const cache = await caches.open(cacheName);
    const hit = await cache.match(request);

    const network = fetch(request)
      .then(async (response) => {
        if (response.ok && response.type === "basic") {
          await cache.put(request, response.clone());
          if (maxEntries) void trimCache(cacheName, maxEntries);
        }
        return response;
      })
      .catch(() => undefined);

    if (hit && !(maxAgeMs && isExpired(hit, maxAgeMs))) {
      void network;
      return hit;
    }

    const fresh = await network;
    // A stale hit still beats an error page when the network is gone.
    if (fresh) return fresh;
    if (hit) return hit;
    return Response.error();
  };
}

/**
 * Navigations: network-first, falling back to the precached offline page.
 *
 * Navigation responses are NEVER written to a cache. Panel routes are
 * session-gated and their HTML/RSC payload can carry user state; keeping it in
 * Cache Storage would survive logout and outlive the session. The offline page
 * is the only HTML this worker is ever allowed to serve from cache.
 *
 * The cached document is a Next static shell. Shells for partially static
 * routes include `__NEXT_CLIENT_RESUME`, which immediately refetches
 * `location.pathname` as an RSC payload. Offline that refetch rejects and the
 * app router swaps this page for the 500 error boundary a few seconds after
 * the shell has already painted. The inline Flight data is enough to hydrate
 * `OfflineView`; the resume hop is what turns the offline page into a 500.
 */
function offlineShellHtml(html) {
  return html.replace(
    /<script>\s*__NEXT_CLIENT_RESUME\s*=\s*[\s\S]*?<\/script>/g,
    ""
  );
}

async function offlineDocument() {
  const cached = await caches.match(OFFLINE_URL, { ignoreSearch: true });
  if (!cached) {
    return new Response(FALLBACK_HTML, {
      status: 503,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  try {
    const headers = new Headers(cached.headers);
    headers.set("Content-Type", "text/html; charset=utf-8");
    // Body length and encoding describe the cached bytes, not the stripped
    // document. Leaving them on makes the browser truncate or gunzip the page.
    headers.delete("Content-Length");
    headers.delete("Content-Encoding");
    return new Response(offlineShellHtml(await cached.text()), {
      status: 200,
      headers,
    });
  } catch {
    return new Response(FALLBACK_HTML, {
      status: 503,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }
}

async function navigationStrategy(event) {
  try {
    const preloaded = await event.preloadResponse;
    if (preloaded) return preloaded;
    return await fetch(event.request);
  } catch {
    return offlineDocument();
  }
}

/**
 * Optimized remote images. Signed upstream URLs are skipped: a signature in the
 * `url` param means the object is access-controlled, i.e. potentially private
 * to this user, and it must not persist past the session.
 */
function isSignedImageRequest(url) {
  const upstream = url.searchParams.get("url") ?? "";
  return (
    upstream.includes("X-Amz-Signature") ||
    upstream.includes("Signature=") ||
    upstream.includes("token=")
  );
}

/**
 * The allowlist. Returns a handler, or `undefined` to leave the request alone
 * (the browser then handles it normally, with no SW involvement).
 */
function matchRule(url) {
  const path = url.pathname;

  // Content-hashed build output. Surviving a deploy here is the ChunkLoadError fix.
  if (path.startsWith("/_next/static/")) {
    return cacheFirst(IMMUTABLE_CACHE, IMMUTABLE_MAX_ENTRIES);
  }

  // Already served `max-age=31536000, immutable` by next.config.js headers().
  if (path.startsWith("/assets/")) {
    return cacheFirst(IMMUTABLE_CACHE, IMMUTABLE_MAX_ENTRIES);
  }

  // ~3.5MB of TF.js WASM + BlazeFace weights, re-fetched on every KYC level-2
  // visit today. Biggest single byte win in the app.
  if (path.startsWith("/alpha-liveness/")) {
    return cacheFirst(LIVENESS_CACHE);
  }

  if (path === "/_next/image") {
    if (isSignedImageRequest(url)) return undefined;
    return staleWhileRevalidate(
      IMAGES_CACHE,
      IMAGES_MAX_ENTRIES,
      IMAGES_MAX_AGE_MS
    );
  }

  if (
    path === "/manifest.webmanifest" ||
    path === "/favicon.ico" ||
    path.startsWith("/favicon-") ||
    path.startsWith("/icons/") ||
    path.startsWith("/android-chrome-") ||
    path === "/apple-touch-icon.png"
  ) {
    return staleWhileRevalidate(SHELL_CACHE);
  }

  return undefined;
}

// ── fetch ────────────────────────────────────────────────────────────────
//
// Guard order matters. Each `return` below is a request this worker never sees
// again, which is the point.
self.addEventListener("fetch", (event) => {
  const request = event.request;

  // Mutations are never cached, never replayed, never queued. Replaying a
  // withdraw or trade POST offline is a double-spend the user never authorized.
  if (request.method !== "GET") return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  // The API lives on another origin and is configured at RUNTIME. Restricting
  // to same-origin excludes every balance, price, order, and KYC response
  // without needing to know the API host.
  if (url.origin !== self.location.origin) return;

  // Belt and braces: an authenticated same-origin GET is never cacheable.
  if (request.headers.has("Authorization")) return;

  // Own route handlers (/api/health) must always hit the network — the offline
  // probe is worthless if it can be answered from cache.
  if (url.pathname.startsWith("/api/")) return;

  // RSC payloads are per-session rendered content, not static assets.
  if (url.searchParams.has("_rsc") || request.headers.get("RSC") === "1")
    return;

  if (request.mode === "navigate") {
    event.respondWith(navigationStrategy(event));
    return;
  }

  const handler = matchRule(url);
  if (!handler) return; // ← deny by default

  event.respondWith(handler(request));
});

// ── web push ─────────────────────────────────────────────────────────────
//
// Backend endpoints already exist:
//   POST/DELETE /api/v1/users/{userUuid}/devices/web-push-subscriptions
// Subscription lifecycle lives in lib/pwa/use-push-subscription.ts.

self.addEventListener("push", (event) => {
  if (!event.data) return;

  let payload;
  try {
    payload = event.data.json();
  } catch {
    payload = { title: "ناربیت", body: event.data.text() };
  }

  const title = payload.title || "ناربیت";
  const options = {
    body: payload.body || "",
    icon: payload.icon || "/android-chrome-192x192.png",
    badge: payload.badge || "/favicon-32x32.png",
    dir: "rtl",
    lang: "fa",
    // Lets the backend collapse repeated notifications of the same kind.
    tag: payload.tag,
    renotify: Boolean(payload.tag),
    data: { url: payload.url || "/", ...(payload.data || {}) },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = event.notification.data?.url || "/";

  event.waitUntil(
    (async () => {
      const all = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });

      // Reuse an open panel tab rather than stacking duplicates.
      for (const client of all) {
        if (new URL(client.url).origin === self.location.origin) {
          await client.focus();
          if ("navigate" in client) await client.navigate(target);
          return;
        }
      }

      await self.clients.openWindow(target);
    })()
  );
});

// Browsers can rotate a subscription without user action. Tell the page so it
// can re-register with the backend; the SW has no access token of its own.
self.addEventListener("pushsubscriptionchange", (event) => {
  event.waitUntil(
    (async () => {
      const all = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      for (const client of all) {
        client.postMessage({ type: "PUSH_SUBSCRIPTION_CHANGED" });
      }
    })()
  );
});
