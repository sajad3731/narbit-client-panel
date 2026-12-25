/** Portfolio build with no backend: set NEXT_PUBLIC_DEMO_MODE=true at build time. */
export const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

/** The one signed-in demo user. */
export const DEMO_USER_UUID = "00000000-0000-4000-8000-00000000d3e0";

const b64 = (value: object) =>
  btoa(JSON.stringify(value)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");

/** Unsigned JWT that never expires, for code that reads `exp` or `sub`. */
export const DEMO_TOKEN = `${b64({ alg: "none", typ: "JWT" })}.${b64({
  sub: DEMO_USER_UUID,
  user_uuid: DEMO_USER_UUID,
  exp: 4102444800,
})}.demo`;
