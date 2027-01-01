import { getRequest } from "@tanstack/react-start/server";

/** Prefer Cloudflare's connecting IP. Fall back so local tests still record a key. */
export function clientIp(): string {
  try {
    const headers = getRequest()?.headers;
    const cf = headers?.get("CF-Connecting-IP")?.trim();
    if (cf) return cf;
    const forwarded = headers?.get("x-forwarded-for")?.split(",")[0]?.trim();
    if (forwarded) return forwarded;
  } catch {
    // Server function tests may run without a request.
  }
  return "unknown";
}
