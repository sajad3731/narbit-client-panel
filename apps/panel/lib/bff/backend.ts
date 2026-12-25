import { NextResponse, type NextRequest } from "next/server";
import { resolveApiBaseUrl } from "@/app/_components/api-base-url";
import { BFF_COOKIE } from "./cookie-names";
import { getAuthMode } from "./auth-mode";
import {
  clearSessionCookies,
  setSessionCookies,
  type SessionTokens,
} from "./cookies";

/**
 * Request headers never forwarded to the backend. `cookie` and
 * `authorization` are stripped so the backend only sees the bearer the BFF
 * sets; the rest are hop-by-hop or recomputed by `fetch`.
 */
const STRIPPED_REQUEST_HEADERS = [
  "authorization",
  "cookie",
  "host",
  "connection",
  "content-length",
  "keep-alive",
  "transfer-encoding",
  "upgrade",
];

/** Absolute backend URL for an API path such as `/api/v1/auth/login`. */
export function backendUrl(pathWithSearch: string): URL {
  return new URL(pathWithSearch, `${resolveApiBaseUrl()}/`);
}

/** Copy of the browser's request headers, safe to send to the backend. */
export function backendRequestHeaders(
  request: NextRequest,
  accessToken?: string | null
): Headers {
  const headers = new Headers(request.headers);
  for (const name of STRIPPED_REQUEST_HEADERS) headers.delete(name);
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  return headers;
}

export function readAccessTokenCookie(request: NextRequest): string | null {
  return request.cookies.get(BFF_COOKIE.ACCESS_TOKEN)?.value || null;
}

/** Route handlers exist only in cookie mode; legacy mode never calls them. */
export function cookieModeOnly(): NextResponse | null {
  return getAuthMode() === "cookie"
    ? null
    : NextResponse.json({ detail: "Not Found" }, { status: 404 });
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/** Re-emit a backend response unchanged (status, content type, body). */
function passthrough(response: Response, body: unknown): NextResponse {
  if (typeof body === "string" || body === null) {
    return new NextResponse(body, {
      status: response.status,
      headers: {
        "content-type": response.headers.get("content-type") ?? "text/plain",
      },
    });
  }
  return NextResponse.json(body, { status: response.status });
}

type TokenPayload = {
  access_token?: string | null;
  refresh_token?: string | null;
  user_uuid?: string | null;
  [key: string]: unknown;
};

function readSessionTokens(body: unknown): SessionTokens | null {
  if (!body || typeof body !== "object") return null;
  const { access_token, refresh_token, user_uuid } = body as TokenPayload;
  if (!access_token || !refresh_token || !user_uuid) return null;
  return {
    accessToken: access_token,
    refreshToken: refresh_token,
    userUuid: user_uuid,
  };
}

/**
 * Forward a token-issuing auth call (login, verify-2fa, credential login
 * finish, register) and move the tokens from the JSON body into cookies.
 *
 * Every other field reaches the browser unchanged. A password login for a
 * 2FA-enabled account answers with only a short-lived temp token in
 * `access_token` and no refresh token; that body passes through untouched,
 * because the client must send the temp token back to verify-2fa. Either way
 * `requires_2fa` is set explicitly, since the client can no longer infer it
 * from the missing `refresh_token`.
 */
export async function forwardTokenIssuingRequest(
  request: NextRequest,
  backendPath: string
): Promise<NextResponse> {
  const blocked = cookieModeOnly();
  if (blocked) return blocked;

  const upstream = await fetch(backendUrl(backendPath), {
    method: "POST",
    headers: backendRequestHeaders(request),
    body: await request.text(),
    cache: "no-store",
  });
  const body = await readBody(upstream);
  if (!upstream.ok) return passthrough(upstream, body);

  const tokens = readSessionTokens(body);
  if (!tokens) {
    return body && typeof body === "object"
      ? NextResponse.json(
          { ...body, requires_2fa: true },
          { status: upstream.status }
        )
      : passthrough(upstream, body);
  }

  const {
    access_token: _accessToken,
    refresh_token: _refreshToken,
    ...rest
  } = body as TokenPayload;
  const response = NextResponse.json(
    { ...rest, requires_2fa: false },
    { status: upstream.status }
  );
  setSessionCookies(response.headers, tokens);
  return response;
}

/**
 * Exchange the refresh-token cookie for a new pair.
 *
 * Contract assumed until the backend publishes it in `api.yaml`:
 * `POST /api/v1/auth/refresh {refresh_token}` → the login output DTO. Switch to
 * the generated fetcher once it exists.
 */
export async function refreshSession(
  request: NextRequest
): Promise<NextResponse> {
  const blocked = cookieModeOnly();
  if (blocked) return blocked;

  const unauthorized = () => {
    const response = NextResponse.json(
      { detail: "Session expired" },
      { status: 401 }
    );
    clearSessionCookies(response.headers);
    return response;
  };

  const refreshToken = request.cookies.get(BFF_COOKIE.REFRESH_TOKEN)?.value;
  if (!refreshToken) return unauthorized();

  let upstream: Response;
  try {
    const headers = backendRequestHeaders(request);
    headers.set("content-type", "application/json");
    upstream = await fetch(backendUrl("/api/v1/auth/refresh"), {
      method: "POST",
      headers,
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { detail: "Refresh unavailable" },
      { status: 503 }
    );
  }

  const tokens = upstream.ok
    ? readSessionTokens(await readBody(upstream))
    : null;
  if (!tokens) {
    // 5xx is the backend failing, not the session ending: keep the cookies.
    if (upstream.status >= 500) {
      return NextResponse.json(
        { detail: "Refresh unavailable" },
        { status: 503 }
      );
    }
    return unauthorized();
  }

  const response = new NextResponse(null, { status: 204 });
  setSessionCookies(response.headers, tokens);
  return response;
}
