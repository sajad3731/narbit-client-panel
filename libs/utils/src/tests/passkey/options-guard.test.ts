import { isPasskeyCreationOptions, isPasskeyRequestOptions } from "../../utils";

const creation = {
  challenge: "Y2hhbGxlbmdl",
  rp: { id: "example.com", name: "Narbit" },
  user: { id: "dXNlci0x", name: "09120000000", displayName: "09120000000" },
  pubKeyCredParams: [{ type: "public-key", alg: -7 }],
  authenticatorSelection: {
    residentKey: "required",
    userVerification: "required",
  },
};

describe("isPasskeyCreationOptions", () => {
  test("should accept well-formed creation options", () => {
    expect(isPasskeyCreationOptions(creation)).toBe(true);
    expect(
      isPasskeyCreationOptions({
        ...creation,
        excludeCredentials: [{ id: "Y3JlZA", type: "public-key" }],
      })
    ).toBe(true);
  });

  test("should reject a missing or empty challenge", () => {
    const { challenge: _, ...withoutChallenge } = creation;
    expect(isPasskeyCreationOptions(withoutChallenge)).toBe(false);
    expect(isPasskeyCreationOptions({ ...creation, challenge: "" })).toBe(
      false
    );
  });

  test("should reject a missing rp id", () => {
    expect(
      isPasskeyCreationOptions({ ...creation, rp: { name: "Narbit" } })
    ).toBe(false);
    expect(isPasskeyCreationOptions({ ...creation, rp: null })).toBe(false);
  });

  test("should reject a malformed user", () => {
    expect(
      isPasskeyCreationOptions({
        ...creation,
        user: { name: "a", displayName: "a" },
      })
    ).toBe(false);
  });

  test("should reject missing pubKeyCredParams", () => {
    expect(
      isPasskeyCreationOptions({ ...creation, pubKeyCredParams: undefined })
    ).toBe(false);
  });

  test("should reject excludeCredentials entries without an id", () => {
    expect(
      isPasskeyCreationOptions({
        ...creation,
        excludeCredentials: [{ type: "public-key" }],
      })
    ).toBe(false);
  });

  test("should reject non-objects", () => {
    for (const value of [null, undefined, "options", 1, []]) {
      expect(isPasskeyCreationOptions(value)).toBe(false);
    }
  });
});

describe("isPasskeyRequestOptions", () => {
  test("should accept request options with only a challenge", () => {
    expect(isPasskeyRequestOptions({ challenge: "Y2hhbGxlbmdl" })).toBe(true);
  });

  test("should accept allowCredentials with ids", () => {
    expect(
      isPasskeyRequestOptions({
        challenge: "Y2hhbGxlbmdl",
        rpId: "example.com",
        allowCredentials: [{ id: "Y3JlZA", type: "public-key" }],
        userVerification: "required",
      })
    ).toBe(true);
  });

  test("should reject a missing challenge", () => {
    expect(isPasskeyRequestOptions({ rpId: "example.com" })).toBe(
      false
    );
    expect(isPasskeyRequestOptions({ challenge: 42 })).toBe(false);
  });

  test("should reject allowCredentials entries without an id", () => {
    expect(
      isPasskeyRequestOptions({
        challenge: "Y2hhbGxlbmdl",
        allowCredentials: [{}],
      })
    ).toBe(false);
  });

  test("should reject non-objects", () => {
    for (const value of [null, undefined, "options", []]) {
      expect(isPasskeyRequestOptions(value)).toBe(false);
    }
  });
});
