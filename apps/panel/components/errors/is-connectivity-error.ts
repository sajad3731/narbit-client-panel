/**
 * Client-side failures that mean "the page could not be reached", as opposed
 * to an application bug or a stale deploy.
 *
 * Kept to the error value itself so a server render and the hydrating client
 * agree. `navigator.onLine` is a separate, client-only signal — see
 * `RouteErrorView`.
 */

import { isChunkLoadError } from "./is-chunk-load-error";

const NETWORK_FAILURE =
  /^(Failed to fetch|Load failed|NetworkError when attempting to fetch resource\.?|Connection closed\.?)$/i;

/**
 * Next errors the Flight stream with this copy when the document connection
 * dies after the shell has painted (`app-index.js`).
 */
const STREAM_CLOSED =
  /unexpectedly closed|loss of wi-fi|unstable internet connection/i;

export function isConnectivityError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;

  // "Loading chunk N failed" while the network is up is a stale deploy. The
  // 500 view reloads to pick up the new build. A dynamic-import fetch failure
  // is the same family and stays on that path unless the browser is offline
  // (`RouteErrorView` checks that separately).
  if (isChunkLoadError(error)) return false;

  if (error.name === "NetworkError") return true;

  return (
    NETWORK_FAILURE.test(error.message) || STREAM_CLOSED.test(error.message)
  );
}
