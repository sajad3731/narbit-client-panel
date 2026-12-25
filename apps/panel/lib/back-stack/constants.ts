export const BACK_STACK_STORAGE_KEY = "narbit:back-stack";

/** Max entries kept; the oldest is dropped first. */
export const BACK_STACK_LIMIT = 30;

/**
 * Pathnames that never enter the back stack: auth routes, `/offline` and every
 * `.../result` page (Back from a result skips the finished flow).
 */
export const BACK_STACK_EXCLUDED_PATTERNS: readonly RegExp[] = [
  /^\/(?:signin|signup|forgot-password)(?:\/|$)/,
  /^\/offline(?:\/|$)/,
  /\/result(?:\/|$)/,
];

export function isBackStackExcluded(pathname: string): boolean {
  return BACK_STACK_EXCLUDED_PATTERNS.some((pattern) => pattern.test(pathname));
}

/**
 * Verification steps that auto-skip ahead on load (onboarding, completed
 * postal / national-card). Neither the history trap nor a back guard runs
 * there: both fought those redirects and left the UI stuck on a loading
 * spinner.
 */
export const BACK_TRAP_SKIPPED_PATTERNS: readonly RegExp[] = [
  /\/verification\/level[12]\/onboarding\/?$/,
  /\/verification\/level2\/method\/(?:default|smart)\/(?:postal|national-card)\/?$/,
];

export function isBackTrapSkipped(pathname: string): boolean {
  return BACK_TRAP_SKIPPED_PATTERNS.some((pattern) => pattern.test(pathname));
}
