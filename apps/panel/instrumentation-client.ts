import * as Sentry from "@sentry/nextjs";
import posthog from "posthog-js";

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

if (process.env.NODE_ENV === "production" && token && host) {
  posthog.init(token, {
    api_host: host,
    defaults: "2026-05-30",
  });
  posthog.register({ app: "panel" });
}

const sentryDsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

// No DSN (local dev) leaves the SDK uninitialised, so every Sentry.capture* call is a no-op. On dev and beta the DSN
// host is the stg-sentry egress proxy: sentry.io answers 403 to Iranian clients.
if (sentryDsn) {
  Sentry.init({
    dsn: sentryDsn,
    environment: process.env.NEXT_PUBLIC_APP_ENV,
    release: process.env.NEXT_PUBLIC_APP_VERSION,
    tracesSampleRate: 0,
    sendDefaultPii: false,
  });
}
