import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { scoutAuthEmail } from "./codes";
import { clientIp } from "./client-ip";
import { rateLimitMessage, recordAttempt, tooManyAttempts } from "./rate-limit";
import { generateRecoveryCodes, hashRecoveryCode, normalizeRecoveryCode } from "./recovery";
import { generateRosterSlug, deriveScoutPassword, isFourDigitPin } from "./scout-pin";
import { listActiveRosterPicker, scoutOnCounselorRoster } from "./scout-login";
import { verifyTurnstile } from "./turnstile";

type Result =
  { ok: true; access_token: string; refresh_token: string } | { ok: false; error: string };

const troopFields = {
  troopNumber: z.string().trim().min(1).max(20),
  troopName: z.string().trim().min(1).max(80),
  council: z.string().trim().min(1).max(80),
};

function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`)
          h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

async function attemptLogin(
  accountKey: string,
  email: string,
  password: string,
  role: "scout" | "counselor",
  opts?: { skipLimitCheck?: boolean },
): Promise<Result> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const ip = clientIp();
  if (!opts?.skipLimitCheck && (await tooManyAttempts(supabaseAdmin, accountKey, ip))) {
    return { ok: false, error: rateLimitMessage() };
  }
  const generic =
    role === "scout"
      ? "That PIN wasn't recognized."
      : "Sign-in failed. Check your email and password.";
  const pub = publicClient();
  const { data, error } = await pub.auth.signInWithPassword({ email, password });
  let ok = !error && !!data.session;
  if (ok) {
    const { data: r } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", data.user!.id)
      .eq("role", role)
      .maybeSingle();
    if (!r) ok = false;
    if (ok && role === "scout") {
      const { data: s } = await supabaseAdmin
        .from("scouts")
        .select("active")
        .eq("id", data.user!.id)
        .maybeSingle();
      if (!s?.active) ok = false;
    }
    if (!ok) await pub.auth.signOut();
  }
  await recordAttempt(supabaseAdmin, accountKey, ip, ok);
  if (!ok || !data.session) return { ok: false, error: generic };
  return {
    ok: true,
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
  };
}

async function storeRecoveryCodes(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  admin: { from: (table: string) => any },
  counselorId: string,
  codes: string[],
): Promise<boolean> {
  const rows = [];
  for (const code of codes)
    rows.push({ counselor_id: counselorId, code_hash: await hashRecoveryCode(code) });
  const { error } = await admin.from("counselor_recovery_codes").insert(rows);
  return !error;
}

export const rosterSignInList = createServerFn({ method: "POST" })
  .inputValidator(z.object({ slug: z.string().min(8).max(64) }))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    try {
      const roster = await listActiveRosterPicker(supabaseAdmin, data.slug);
      if (!roster) return { ok: false as const, error: "This sign-in link is not valid." };
      return { ok: true as const, scouts: roster.scouts };
    } catch {
      return { ok: false as const, error: "Could not load the roster sign-in page." };
    }
  });

export const scoutPinLogin = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      slug: z.string().min(8).max(64),
      scoutId: z.string().uuid(),
      pin: z.string().regex(/^\d{4}$/),
      turnstileToken: z.string().max(2048).optional(),
    }),
  )
  .handler(async ({ data }): Promise<Result> => {
    const ip = clientIp();
    const bot = await verifyTurnstile(data.turnstileToken, "pin", ip);
    if (!bot.ok) return { ok: false, error: bot.error };
    if (!isFourDigitPin(data.pin)) return { ok: false, error: "Enter your 4-digit PIN." };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const scout = await scoutOnCounselorRoster(supabaseAdmin, data.slug, data.scoutId);
    const accountKey = `scout:${data.scoutId}`;
    if (await tooManyAttempts(supabaseAdmin, accountKey, ip)) {
      return { ok: false, error: rateLimitMessage() };
    }
    if (!scout) {
      await recordAttempt(supabaseAdmin, accountKey, ip, false);
      return { ok: false, error: "That PIN wasn't recognized." };
    }
    const password = await deriveScoutPassword(scout.id, data.pin);
    return attemptLogin(accountKey, scoutAuthEmail(scout.account_id), password, "scout", {
      skipLimitCheck: true,
    });
  });

export const counselorLogin = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      email: z.string().email().max(200),
      password: z.string().min(1).max(200),
      turnstileToken: z.string().max(2048).optional(),
    }),
  )
  .handler(async ({ data }) => {
    const ip = clientIp();
    const bot = await verifyTurnstile(data.turnstileToken, "login", ip);
    if (!bot.ok) return { ok: false as const, error: bot.error };
    const email = data.email.trim().toLowerCase();
    return attemptLogin(`counselor:${email}`, email, data.password, "counselor");
  });

export const setupStatus = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { count, error } = await supabaseAdmin
    .from("user_roles")
    .select("id", { count: "exact", head: true })
    .eq("role", "counselor");
  if (error) throw new Error("Could not check counselor setup.");
  return { needsSetup: (count ?? 0) === 0 };
});

/** Self-service counselor sign-up. Replaces the old one-time /setup form. */
export const counselorSignup = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      email: z.string().email().max(200),
      password: z.string().min(12).max(128),
      ...troopFields,
      attestation: z.literal(true),
      turnstileToken: z.string().max(2048).optional(),
    }),
  )
  .handler(
    async ({
      data,
    }): Promise<{ ok: true; recoveryCodes: string[] } | { ok: false; error: string }> => {
      const ip = clientIp();
      const bot = await verifyTurnstile(data.turnstileToken, "signup", ip);
      if (!bot.ok) return { ok: false, error: bot.error };

      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const email = data.email.trim().toLowerCase();
      const accountKey = `counselor-signup:${email}`;
      if (await tooManyAttempts(supabaseAdmin, accountKey, ip)) {
        return { ok: false, error: rateLimitMessage() };
      }

      const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
        email,
        password: data.password,
        email_confirm: true,
      });
      if (error || !created.user) {
        await recordAttempt(supabaseAdmin, accountKey, ip, false);
        return {
          ok: false,
          error: "Could not create account. That email may already be registered.",
        };
      }

      const userId = created.user.id;
      const { error: roleErr } = await supabaseAdmin
        .from("user_roles")
        .insert({ user_id: userId, role: "counselor" });
      const { error: profileErr } = await supabaseAdmin.from("counselors").insert({
        id: userId,
        email,
        troop_number: data.troopNumber,
        troop_name: data.troopName,
        council: data.council,
        roster_slug: generateRosterSlug(),
      });
      const recoveryCodes = generateRecoveryCodes();
      const stored = profileErr
        ? false
        : await storeRecoveryCodes(supabaseAdmin, userId, recoveryCodes);
      if (roleErr || profileErr || !stored) {
        await supabaseAdmin.auth.admin.deleteUser(userId);
        await recordAttempt(supabaseAdmin, accountKey, ip, false);
        return { ok: false, error: "Could not finish creating the counselor account." };
      }
      await recordAttempt(supabaseAdmin, accountKey, ip, true);
      return { ok: true, recoveryCodes };
    },
  );

export const recoverCounselorPassword = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      email: z.string().email().max(200),
      recoveryCode: z.string().min(8).max(40),
      password: z.string().min(12).max(128),
      turnstileToken: z.string().max(2048).optional(),
    }),
  )
  .handler(async ({ data }): Promise<{ ok: true } | { ok: false; error: string }> => {
    const ip = clientIp();
    const bot = await verifyTurnstile(data.turnstileToken, "recover", ip);
    if (!bot.ok) return { ok: false, error: bot.error };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const email = data.email.trim().toLowerCase();
    const accountKey = `counselor-recover:${email}`;
    if (await tooManyAttempts(supabaseAdmin, accountKey, ip)) {
      return { ok: false, error: rateLimitMessage() };
    }

    const generic = { ok: false as const, error: "That email or recovery code wasn't recognized." };
    const { data: counselor, error: lookupErr } = await supabaseAdmin
      .from("counselors")
      .select("id")
      .eq("email", email)
      .maybeSingle();
    if (lookupErr) return { ok: false, error: "Could not check recovery codes." };
    if (!counselor) {
      await recordAttempt(supabaseAdmin, accountKey, ip, false);
      return generic;
    }

    const codeHash = await hashRecoveryCode(normalizeRecoveryCode(data.recoveryCode));
    const { data: row } = await supabaseAdmin
      .from("counselor_recovery_codes")
      .select("id")
      .eq("counselor_id", counselor.id)
      .eq("code_hash", codeHash)
      .is("used_at", null)
      .maybeSingle();
    if (!row) {
      await recordAttempt(supabaseAdmin, accountKey, ip, false);
      return generic;
    }

    const { error: pwErr } = await supabaseAdmin.auth.admin.updateUserById(counselor.id, {
      password: data.password,
    });
    if (pwErr) {
      await recordAttempt(supabaseAdmin, accountKey, ip, false);
      return { ok: false, error: "Could not update the password." };
    }
    await supabaseAdmin
      .from("counselor_recovery_codes")
      .update({ used_at: new Date().toISOString() })
      .eq("id", row.id);
    await recordAttempt(supabaseAdmin, accountKey, ip, true);
    return { ok: true };
  });
