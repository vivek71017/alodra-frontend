import { describe, it, expect } from "vitest";
import { jwtDecode } from "./jwtDecode";

/** Builds a syntactically valid (but unsigned/fake) JWT for decode-only testing —
 *  jwtDecode never verifies signatures, so this is sufficient without a real secret. */
function fakeJwt(payload: object): string {
  const base64url = (obj: object) =>
    btoa(JSON.stringify(obj)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `${base64url({ alg: "HS256", typ: "JWT" })}.${base64url(payload)}.fake-signature`;
}

describe("jwtDecode", () => {
  it("decodes a well-formed token's payload", () => {
    const token = fakeJwt({ sub: "user-123", role: "ADMIN", exp: 1999999999 });

    const claims = jwtDecode(token);

    expect(claims).toEqual({ sub: "user-123", role: "ADMIN", exp: 1999999999 });
  });

  it("returns null for a malformed token instead of throwing", () => {
    expect(jwtDecode("not-a-real-jwt")).toBeNull();
    expect(jwtDecode("")).toBeNull();
    expect(jwtDecode("a.b")).toBeNull();
  });

  it("handles unicode characters in claims correctly", () => {
    const token = fakeJwt({ sub: "user-456", role: "CUSTOMER", note: "café" });

    const claims = jwtDecode(token);

    expect((claims as any).note).toBe("café");
  });
});
