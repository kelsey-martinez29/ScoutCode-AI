import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { deleteOwnedScout } from "./roster-ops";
import { generateRecoveryCodes, hashRecoveryCode } from "./recovery";
import { generateRosterSlug } from "./scout-pin";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function assertCounselor(ctx: { supabase: any; userId: string }) {
  const { data } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "counselor" });
  if (!data) throw new Error("Forbidden");
}

function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
  });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function counselorEmail(admin: { from: (table: string) => any }, counselorId: string) {
  const { data, error } = await admin
    .from("counselors")
    .select("email")
    .eq("id", counselorId)
    .maybeSingle();
  if (error || !data?.email) return null;
  return data.email as string;
}

async function passwordMatches(email: string, password: string): Promise<boolean> {
  const pub = publicClient();
  const { data, error } = await pub.auth.signInWithPassword({ email, password });
  if (error || !data.session) return false;
  await pub.auth.signOut();
  return true;
}

export const getCounselorProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertCounselor(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("counselors")
      .select("email, troop_number, troop_name, council, roster_slug")
      .eq("id", context.userId)
      .maybeSingle();
    if (error) return { ok: false as const, error: "Could not load counselor settings." };
    if (!data) return { ok: false as const, error: "Counselor profile not found." };
    return { ok: true as const, profile: data };
  });

export const updateCounselorProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      troopNumber: z.string().trim().min(1).max(20),
      troopName: z.string().trim().min(1).max(80),
      council: z.string().trim().min(1).max(80),
    }),
  )
  .handler(async ({ data, context }) => {
    await assertCounselor(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("counselors")
      .update({
        troop_number: data.troopNumber,
        troop_name: data.troopName,
        council: data.council,
      })
      .eq("id", context.userId);
    if (error) return { ok: false as const, error: "Could not save troop details." };
    return { ok: true as const };
  });

export const changeCounselorPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      currentPassword: z.string().min(1).max(200),
      newPassword: z.string().min(12).max(128),
    }),
  )
  .handler(async ({ data, context }) => {
    await assertCounselor(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const email = await counselorEmail(supabaseAdmin, context.userId);
    if (!email) return { ok: false as const, error: "Counselor profile not found." };
    if (!(await passwordMatches(email, data.currentPassword))) {
      return { ok: false as const, error: "Current password is incorrect." };
    }
    const { error } = await supabaseAdmin.auth.admin.updateUserById(context.userId, {
      password: data.newPassword,
    });
    if (error) return { ok: false as const, error: "Could not change password." };
    return { ok: true as const };
  });

export const regenerateRecoveryCodes = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ password: z.string().min(1).max(200) }))
  .handler(async ({ data, context }) => {
    await assertCounselor(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const email = await counselorEmail(supabaseAdmin, context.userId);
    if (!email) return { ok: false as const, error: "Counselor profile not found." };
    if (!(await passwordMatches(email, data.password))) {
      return { ok: false as const, error: "Password is incorrect." };
    }
    const { error: delErr } = await supabaseAdmin
      .from("counselor_recovery_codes")
      .delete()
      .eq("counselor_id", context.userId);
    if (delErr) return { ok: false as const, error: "Could not replace recovery codes." };
    const codes = generateRecoveryCodes();
    const rows = [];
    for (const code of codes) {
      rows.push({ counselor_id: context.userId, code_hash: await hashRecoveryCode(code) });
    }
    const { error } = await supabaseAdmin.from("counselor_recovery_codes").insert(rows);
    if (error) return { ok: false as const, error: "Could not save recovery codes." };
    return { ok: true as const, recoveryCodes: codes };
  });

export const regenerateRosterSlug = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertCounselor(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const roster_slug = generateRosterSlug();
    const { error } = await supabaseAdmin
      .from("counselors")
      .update({ roster_slug })
      .eq("id", context.userId);
    if (error) return { ok: false as const, error: "Could not regenerate the sign-in link." };
    return { ok: true as const, rosterSlug: roster_slug };
  });

export const deleteCounselorAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ password: z.string().min(1).max(200), confirm: z.literal("DELETE") }))
  .handler(async ({ data, context }) => {
    await assertCounselor(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const email = await counselorEmail(supabaseAdmin, context.userId);
    if (!email) return { ok: false as const, error: "Counselor profile not found." };
    if (!(await passwordMatches(email, data.password))) {
      return { ok: false as const, error: "Password is incorrect." };
    }

    const { data: scouts, error: listErr } = await supabaseAdmin
      .from("scouts")
      .select("id")
      .eq("counselor_id", context.userId);
    if (listErr) return { ok: false as const, error: "Could not load this counselor's Scouts." };
    for (const scout of scouts ?? []) {
      const removed = await deleteOwnedScout(supabaseAdmin, context.userId, scout.id);
      if (!removed.ok) return removed;
    }

    await supabaseAdmin
      .from("counselor_recovery_codes")
      .delete()
      .eq("counselor_id", context.userId);
    await supabaseAdmin.from("counselors").delete().eq("id", context.userId);
    await supabaseAdmin.from("login_attempts").delete().eq("account_key", `counselor:${email}`);
    const { error } = await supabaseAdmin.auth.admin.deleteUser(context.userId);
    if (error) return { ok: false as const, error: "Could not delete the counselor login." };
    return { ok: true as const };
  });
