import { IS_DEMO } from "./config";

export { IS_DEMO, DEMO_TOKEN, DEMO_USER_UUID } from "./config";

/** `fetch`, except a demo build answers from the in-memory mock. */
export async function apiFetch(input: string, init: RequestInit = {}): Promise<Response> {
  if (!IS_DEMO) return fetch(input, init);
  return (await import("./server")).demoFetch(input, init);
}
