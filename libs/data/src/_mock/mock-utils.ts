/**
 * Shared helpers for the in-browser mock services (cards, gift cards) that
 * stand in for backend endpoints which do not exist yet. Delete together with
 * the mocks once the real API ships.
 */
import { decimalize } from "@narbit/utils";
import type { ApiError } from "../api-error";

/** Accepted one-time code in every mock flow. */
export const MOCK_OTP = "123456";

export function mockDelay(min = 350, max = 900): Promise<void> {
  const ms = min + Math.random() * (max - min);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Builds the same envelope `customFetch` throws, so UI error handling is real. */
export function mockApiError(
  status: number,
  code: string,
  messageFa: string,
  messageEn: string,
  displayType: "TOAST" | "VALIDATION" = "TOAST",
  argument?: string
): ApiError {
  return {
    error: code,
    status,
    detail: {
      code,
      message_fa: messageFa,
      message_en: messageEn,
      http_status: status,
      display_type: displayType,
      argument,
    },
  };
}

export function mockUuid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;
}

export function assertMockOtp(otp: string): void {
  if (otp !== MOCK_OTP) {
    throw mockApiError(
      400,
      "INVALID_OTP",
      "کد تأیید نادرست است.",
      "The verification code is incorrect.",
      "VALIDATION",
      "otp"
    );
  }
}

export function assertMockWalletBalance(
  availableUsdt: string,
  totalUsdt: string
): void {
  if (decimalize(availableUsdt).lt(totalUsdt)) {
    throw mockApiError(
      400,
      "INSUFFICIENT_BALANCE",
      "موجودی تتر کیف پول شما کافی نیست.",
      "Your USDT wallet balance is insufficient.",
      "VALIDATION",
      "amount"
    );
  }
}

/** JSON in localStorage with an in-memory fallback (private mode, SSR). */
export function createMockStore<T>(prefix: string, empty: () => T) {
  const memory = new Map<string, T>();
  return {
    read(userUuid: string): T {
      const key = prefix + userUuid;
      try {
        const raw = globalThis.localStorage?.getItem(key);
        if (raw) return { ...empty(), ...(JSON.parse(raw) as T) };
      } catch {
        // fall through to memory
      }
      return memory.get(key) ?? empty();
    },
    write(userUuid: string, state: T): void {
      const key = prefix + userUuid;
      memory.set(key, state);
      try {
        globalThis.localStorage?.setItem(key, JSON.stringify(state));
      } catch {
        // memory copy is enough
      }
    },
  };
}
