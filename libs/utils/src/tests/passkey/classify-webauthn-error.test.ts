import { classifyWebAuthnError } from "../../utils";

describe("classifyWebAuthnError", () => {
  const cases = [
    // WebAuthnError from @simplewebauthn/browser: `name` is the cause's name.
    [{ name: "AbortError", code: "ERROR_CEREMONY_ABORTED" }, "user_cancel"],
    [
      { name: "NotAllowedError", code: "ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY" },
      "user_cancel",
    ],
    [
      {
        name: "InvalidStateError",
        code: "ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED",
      },
      "already_registered",
    ],
    [{ name: "SecurityError", code: "ERROR_INVALID_RP_ID" }, "security"],
    [{ name: "SecurityError", code: "ERROR_INVALID_DOMAIN" }, "security"],
    [
      { name: "UnknownError", code: "ERROR_AUTHENTICATOR_GENERAL_ERROR" },
      "unknown",
    ],
    [
      {
        name: "NotSupportedError",
        code: "ERROR_AUTHENTICATOR_NO_SUPPORTED_PUBKEYCREDPARAMS_ALG",
      },
      "unknown",
    ],
    [
      {
        name: "ConstraintError",
        code: "ERROR_AUTHENTICATOR_MISSING_USER_VERIFICATION_SUPPORT",
      },
      "unknown",
    ],
    // Raw DOMException names, no code.
    [{ name: "NotAllowedError" }, "user_cancel"],
    [{ name: "AbortError" }, "user_cancel"],
    [{ name: "InvalidStateError" }, "already_registered"],
    [{ name: "SecurityError" }, "security"],
    [{ name: "UnknownError" }, "unknown"],
    [{ name: "NotSupportedError" }, "unknown"],
    [{ name: "ConstraintError" }, "unknown"],
    // Not an error object at all.
    [null, "unknown"],
    ["boom", "unknown"],
    [new Error("boom"), "unknown"],
  ] as const;

  test.each(cases)("should classify %j as %s", (error, expected) => {
    const result = classifyWebAuthnError(error);
    expect(result.code).toBe(expected);
    expect(result.cancelled).toBe(expected === "user_cancel");
  });

  test("should not treat InvalidStateError on get as already registered", () => {
    expect(
      classifyWebAuthnError({ name: "InvalidStateError" }, "get").code
    ).toBe("unknown");
  });

  test("should honour the library code on get", () => {
    expect(
      classifyWebAuthnError(
        { code: "ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED" },
        "get"
      ).code
    ).toBe("already_registered");
  });
});
