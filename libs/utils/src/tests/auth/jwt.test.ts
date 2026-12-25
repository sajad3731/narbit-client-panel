import { decodeJwtExp, jwtSecondsUntilExpiry } from "../../utils";

const encode = (value: unknown) =>
  Buffer.from(JSON.stringify(value)).toString("base64url");

const makeJwt = (payload: unknown) =>
  `${encode({ alg: "HS256", typ: "JWT" })}.${encode(payload)}.signature`;

describe("decodeJwtExp", () => {
  test("should return exp from a JWT payload", () => {
    expect(decodeJwtExp(makeJwt({ sub: "u", exp: 1_700_000_000 }))).toBe(
      1_700_000_000
    );
  });

  test("should decode base64url payloads that need padding and url-safe chars", () => {
    const token = makeJwt({ sub: "??>>~~", exp: 42 });
    expect(token.split(".")[1]).toMatch(/[-_]/);
    expect(decodeJwtExp(token)).toBe(42);
  });

  test("should return null when exp is missing or not a number", () => {
    expect(decodeJwtExp(makeJwt({ sub: "u" }))).toBeNull();
    expect(decodeJwtExp(makeJwt({ exp: "1700" }))).toBeNull();
  });

  test("should return null for non-JWT input without throwing", () => {
    expect(decodeJwtExp(undefined)).toBeNull();
    expect(decodeJwtExp("")).toBeNull();
    expect(decodeJwtExp("opaque-token")).toBeNull();
    expect(decodeJwtExp("a.%%%.c")).toBeNull();
    expect(decodeJwtExp(`a.${encode("not-an-object")}.c`)).toBeNull();
  });
});

describe("jwtSecondsUntilExpiry", () => {
  test("should return remaining seconds", () => {
    const token = makeJwt({ exp: 1_000 });
    expect(jwtSecondsUntilExpiry(token, 900_000)).toBe(100);
  });

  test("should clamp expired tokens to zero", () => {
    const token = makeJwt({ exp: 1_000 });
    expect(jwtSecondsUntilExpiry(token, 2_000_000)).toBe(0);
  });

  test("should return null when exp is unreadable", () => {
    expect(jwtSecondsUntilExpiry("opaque-token")).toBeNull();
  });
});
