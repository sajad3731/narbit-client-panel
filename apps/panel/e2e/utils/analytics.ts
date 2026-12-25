import { type Page, type Response } from "@playwright/test";
import { expectPageFullyLoaded } from "./helpers";

/** Structured metrics emitted via `console.log` for CI / custom reporters. */
export type FlowAnalytics = {
  flow: "trade" | "deposit" | "withdraw" | "markets";
  page: string;
  /** Time from navigation start until page is fully interactive (DoD). */
  ttiMs?: number;
  /** Wall time for the final submit API call to resolve. */
  submitDurationMs?: number;
  /** HTTP status / API error codes observed on graceful failure. */
  errorCodes?: Array<string | number>;
  outcome: "success" | "graceful_failure" | "blocked" | "partial";
  detail?: string;
};

/**
 * Emit a single JSON line prefixed for easy grepping:
 *   `[e2e-analytics] {...}`
 */
export function logFlowAnalytics(metric: FlowAnalytics): void {
  // Keep one line so Playwright list reporter / CI logs stay parseable.
  console.log(`[e2e-analytics] ${JSON.stringify(metric)}`);
}

/**
 * Navigate to `path`, apply Definition of Done, then run an optional
 * "ready" check (e.g. heading visible). Returns TTI in milliseconds.
 */
export async function gotoAndMeasureTti(
  page: Page,
  path: string,
  ready?: () => Promise<void>
): Promise<number> {
  const started = Date.now();
  await page.goto(path, { waitUntil: "domcontentloaded" });
  await expectPageFullyLoaded(page);
  if (ready) {
    await ready();
  }
  return Date.now() - started;
}

export type TimedApiResult = {
  durationMs: number;
  status: number;
  url: string;
  /** Best-effort error code extracted from JSON body. */
  errorCode?: string | number;
};

/**
 * Run `action` while waiting for the first matching API response.
 * Measures wall-clock duration from action start → response finish.
 */
export async function measureApiSubmission(
  page: Page,
  match: (response: Response) => boolean,
  action: () => Promise<void>,
  options: { timeout?: number } = {}
): Promise<TimedApiResult> {
  const timeout = options.timeout ?? 45_000;
  const started = Date.now();
  const responsePromise = page.waitForResponse(match, { timeout });
  await action();
  const response = await responsePromise;
  const durationMs = Date.now() - started;

  let errorCode: string | number | undefined;
  try {
    const body = (await response.json()) as {
      detail?: { code?: string | number; message_fa?: string };
      code?: string | number;
      error?: { code?: string | number };
    };
    errorCode =
      body?.detail?.code ?? body?.code ?? body?.error?.code ?? undefined;
  } catch {
    // Non-JSON bodies are fine — status alone is enough.
  }

  if (!response.ok() && errorCode === undefined) {
    errorCode = response.status();
  }

  return {
    durationMs,
    status: response.status(),
    url: response.url(),
    errorCode,
  };
}

/** Match Narbit user-scoped API paths regardless of host / uuid. */
export function matchUserApi(
  pathFragment: string,
  method?: string
): (response: Response) => boolean {
  const needle = pathFragment.replace(/^\//, "");
  return (response) => {
    if (method && response.request().method() !== method) return false;
    return response.url().includes(needle);
  };
}
