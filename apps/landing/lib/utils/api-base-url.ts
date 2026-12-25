/**
 * Normalize NEXT_PUBLIC_API_URL so callers can safely append `/api/...`
 * without producing a double slash (which the API returns as 404).
 */
export function getApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
}
