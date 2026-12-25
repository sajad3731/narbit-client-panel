import * as Sentry from "@sentry/browser";
import posthog from "posthog-js";

const sentryDsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

// Browser-side error reporting. No DSN (local dev, *-dev builds) leaves the SDK uninitialised, so every
// Sentry.capture* call elsewhere is a no-op. Events go to the DSN host, which on staging is the egress proxy
// (sentry.io answers 403 to Iranian clients).
if (sentryDsn) {
  Sentry.init({
    dsn: sentryDsn,
    environment: process.env.NEXT_PUBLIC_APP_ENV,
    release: process.env.NEXT_PUBLIC_APP_VERSION,
    tracesSampleRate: 0,
    sendDefaultPii: false,
  });
}

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

if (process.env.NODE_ENV === "production" && token && host) {
  posthog.init(token, {
    api_host: host,
    defaults: "2026-05-30",
  });
  posthog.register({ app: "landing" });
}
