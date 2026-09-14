interface JwtClaims {
  sub?: string;
  role?: string;
  exp?: number;
  iat?: number;
}

/**
 * Decodes (does NOT verify) a JWT's payload — fine for reading non-sensitive claims like
 * `role` to drive UI, since the actual authorization decision always happens server-side
 * against the same token. Never trust this for anything security-relevant client-side.
 */
export function jwtDecode(token: string): JwtClaims | null {
  try {
    const payload = token.split(".")[1];
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"))
        .join("")
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}
