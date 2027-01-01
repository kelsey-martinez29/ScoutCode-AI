import { RATE_LIMIT } from "./codes";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AdminClient = { from: (table: string) => any };

export async function tooManyAttempts(
  admin: AdminClient,
  accountKey: string,
  ip: string,
): Promise<boolean> {
  const since = new Date(Date.now() - RATE_LIMIT.windowMinutes * 60_000).toISOString();
  const minuteAgo = new Date(Date.now() - 60_000).toISOString();
  const [{ count: acctFails }, { count: ipFails }, { count: globalFails }] = await Promise.all([
    admin
      .from("login_attempts")
      .select("id", { count: "exact", head: true })
      .eq("account_key", accountKey)
      .eq("success", false)
      .gte("created_at", since),
    admin
      .from("login_attempts")
      .select("id", { count: "exact", head: true })
      .eq("ip", ip)
      .eq("success", false)
      .gte("created_at", since),
    admin
      .from("login_attempts")
      .select("id", { count: "exact", head: true })
      .eq("success", false)
      .gte("created_at", minuteAgo),
  ]);
  return (
    (acctFails ?? 0) >= RATE_LIMIT.maxFailuresPerAccount ||
    (ipFails ?? 0) >= RATE_LIMIT.maxFailuresPerIp ||
    (globalFails ?? 0) >= RATE_LIMIT.maxFailuresGlobalPerMinute
  );
}

export async function recordAttempt(
  admin: AdminClient,
  accountKey: string,
  ip: string,
  success: boolean,
): Promise<void> {
  await admin.from("login_attempts").insert({ account_key: accountKey, ip, success });
}

export function rateLimitMessage(): string {
  return `Too many tries. Please wait ${RATE_LIMIT.windowMinutes} minutes and try again.`;
}
