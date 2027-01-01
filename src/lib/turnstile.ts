export type TurnstileAction = "signup" | "login" | "recover" | "pin";

export function turnstileSkipped(): boolean {
  const skip = process.env["TURNSTILE_SKIP"];
  if (skip === "1" || skip === "true") return true;
  if (!process.env["TURNSTILE_SECRET"] && process.env["NODE_ENV"] !== "production") return true;
  return false;
}

export async function verifyTurnstile(
  token: string | undefined,
  action: TurnstileAction,
  remoteIp: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (turnstileSkipped()) return { ok: true };

  const secret = process.env["TURNSTILE_SECRET"];
  const expectedHostnames = new Set(
    (process.env["TURNSTILE_HOSTNAMES"] ?? "")
      .split(",")
      .map((hostname) => hostname.trim())
      .filter(Boolean),
  );
  if (!secret || expectedHostnames.size === 0) {
    return { ok: false, error: "Bot check is not configured." };
  }
  if (typeof token !== "string" || token.length === 0 || token.length > 2048) {
    return { ok: false, error: "Complete the bot check and try again." };
  }

  let result: { success?: boolean; action?: string; hostname?: string };
  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      signal: AbortSignal.timeout(10_000),
      body: new URLSearchParams({
        secret,
        response: token,
        remoteip: remoteIp,
      }),
    });
    if (!response.ok) throw new Error(`siteverify ${response.status}`);
    result = (await response.json()) as { success?: boolean; action?: string; hostname?: string };
  } catch {
    return { ok: false, error: "Bot check failed. Try again." };
  }

  if (
    !result.success ||
    result.action !== action ||
    !result.hostname ||
    !expectedHostnames.has(result.hostname)
  ) {
    return { ok: false, error: "Bot check failed. Try again." };
  }
  return { ok: true };
}
