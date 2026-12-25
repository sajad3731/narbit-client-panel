import { isSameOriginMutation } from "../../utils";

const base = {
  method: "POST",
  secFetchSite: null,
  origin: null,
  host: "example.com",
};

describe("isSameOriginMutation", () => {
  test("should allow safe methods regardless of headers", () => {
    for (const method of ["GET", "head", "OPTIONS"]) {
      expect(
        isSameOriginMutation({ ...base, method, secFetchSite: "cross-site" })
      ).toBe(true);
    }
  });

  test("should allow mutations with Sec-Fetch-Site same-origin", () => {
    expect(isSameOriginMutation({ ...base, secFetchSite: "same-origin" })).toBe(
      true
    );
  });

  test("should reject mutations with any other Sec-Fetch-Site value", () => {
    for (const secFetchSite of ["same-site", "cross-site", "none"]) {
      expect(
        isSameOriginMutation({
          ...base,
          secFetchSite,
          origin: "https://narbit-panel-demo.sajad-mahdian.workers.dev",
        })
      ).toBe(false);
    }
  });

  test("should fall back to Origin when Sec-Fetch-Site is absent", () => {
    expect(
      isSameOriginMutation({ ...base, origin: "https://narbit-panel-demo.sajad-mahdian.workers.dev" })
    ).toBe(true);
    expect(
      isSameOriginMutation({ ...base, origin: "https://evil.example" })
    ).toBe(false);
    expect(
      isSameOriginMutation({
        ...base,
        origin: "https://narbit-panel-demo.sajad-mahdian.workers.dev.evil.example",
      })
    ).toBe(false);
  });

  test("should compare ports as part of the host", () => {
    expect(
      isSameOriginMutation({
        ...base,
        host: "localhost:3000",
        origin: "http://localhost:3000",
      })
    ).toBe(true);
    expect(
      isSameOriginMutation({
        ...base,
        host: "localhost:3000",
        origin: "http://localhost:4000",
      })
    ).toBe(false);
  });

  test("should reject mutations with neither header, or an opaque Origin", () => {
    expect(isSameOriginMutation(base)).toBe(false);
    expect(isSameOriginMutation({ ...base, origin: "null" })).toBe(false);
    expect(isSameOriginMutation({ ...base, origin: "not a url" })).toBe(false);
  });
});
