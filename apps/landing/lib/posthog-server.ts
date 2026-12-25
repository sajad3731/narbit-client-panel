/**
 * Server-side PostHog client for App Router captures / flags.
 * Production-only. Callers must `await client.shutdown()` after use so events flush.
 */
import { PostHog } from "posthog-node";

export function PostHogClient() {
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;
  if (process.env.NODE_ENV !== "production" || !token || !host) {
    throw new Error(
      "PostHogClient requires production NODE_ENV and PostHog token/host"
    );
  }
  return new PostHog(token, {
    host,
    flushAt: 1,
    flushInterval: 0,
  });
}
