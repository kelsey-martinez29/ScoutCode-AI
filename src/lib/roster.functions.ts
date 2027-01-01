import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { deriveScoutPassword, generateScoutPin, isWeakPin } from "./scout-pin";
import {
  MAX_SCOUTS_PER_COUNSELOR,
  countCounselorScouts,
  createOwnedDemoRoster,
  createOwnedScout,
  deleteOwnedScout,
  getOwnedScout,
} from "./roster-ops";
import { rosterLimitMessage } from "./roster-limit";
import { formatScoutInitials } from "./scout-identity";

const initial = z
  .string()
  .trim()
  .length(1)
  .regex(/^[A-Za-z]$/, "Use a single letter");

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function assertCounselor(ctx: { supabase: any; userId: string }) {
  const { data } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "counselor" });
  if (!data) throw new Error("Forbidden");
}

export const createScout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      firstInitial: initial,
      middleInitial: z.union([z.literal(""), initial]).optional(),
      lastInitial: initial,
      isDemo: z.boolean(),
      pin: z
        .string()
        .regex(/^\d{4}$/)
        .optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    await assertCounselor(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if ((await countCounselorScouts(supabaseAdmin, context.userId)) >= MAX_SCOUTS_PER_COUNSELOR) {
      return { ok: false as const, error: rosterLimitMessage() };
    }
    try {
      const middle = data.middleInitial ? data.middleInitial : null;
      if (data.pin && isWeakPin(data.pin)) {
        return { ok: false as const, error: "Choose a less obvious 4-digit PIN." };
      }
      const s = await createOwnedScout(
        supabaseAdmin,
        context.userId,
        data.firstInitial,
        middle,
        data.lastInitial,
        data.isDemo,
        data.pin,
      );
      return { ok: true as const, credentials: [s] };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not create Scout account.";
      return { ok: false as const, error: message };
    }
  });

export const createDemoRoster = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertCounselor(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    try {
      return await createOwnedDemoRoster(supabaseAdmin, context.userId);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not create demo Scouts.";
      return { ok: false as const, error: message };
    }
  });

export const resetScoutPin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      scoutId: z.string().uuid(),
      pin: z
        .string()
        .regex(/^\d{4}$/)
        .optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    await assertCounselor(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const s = await getOwnedScout(supabaseAdmin, context.userId, data.scoutId);
    if (!s) return { ok: false as const, error: "Scout not found" };
    const pin = data.pin ?? generateScoutPin();
    if (isWeakPin(pin)) return { ok: false as const, error: "Choose a less obvious 4-digit PIN." };
    const { error } = await supabaseAdmin.auth.admin.updateUserById(data.scoutId, {
      password: await deriveScoutPassword(data.scoutId, pin),
    });
    if (error) return { ok: false as const, error: "PIN reset failed" };
    await supabaseAdmin
      .from("scouts")
      .update({ code_reset_at: new Date().toISOString() })
      .eq("id", data.scoutId);
    await supabaseAdmin.from("login_attempts").delete().eq("account_key", `scout:${s.id}`);
    await supabaseAdmin.from("login_attempts").delete().eq("account_key", `scout:${s.account_id}`);
    return {
      ok: true as const,
      credentials: [
        {
          id: data.scoutId,
          accountId: s.account_id,
          pin,
          name: formatScoutInitials(s),
        },
      ],
    };
  });

export const setScoutActive = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ scoutId: z.string().uuid(), active: z.boolean() }))
  .handler(async ({ data, context }) => {
    await assertCounselor(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const s = await getOwnedScout(supabaseAdmin, context.userId, data.scoutId);
    if (!s) return { ok: false as const, error: "Scout not found" };
    const { error: banErr } = await supabaseAdmin.auth.admin.updateUserById(data.scoutId, {
      ban_duration: data.active ? "none" : "876000h",
    });
    if (banErr) return { ok: false as const, error: "Could not update Scout access." };
    const { error } = await supabaseAdmin
      .from("scouts")
      .update({ active: data.active })
      .eq("id", data.scoutId)
      .eq("counselor_id", context.userId);
    if (error) return { ok: false as const, error: "Could not update Scout access." };
    return { ok: true as const };
  });

export const deleteScout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ scoutId: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    await assertCounselor(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    return deleteOwnedScout(supabaseAdmin, context.userId, data.scoutId);
  });
