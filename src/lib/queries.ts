import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const meQuery = queryOptions({
  queryKey: ["me"],
  queryFn: async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) throw new Error("Not signed in");
    const { data } = await supabase.from("scouts").select("*").eq("id", u.user.id).maybeSingle();
    return { userId: u.user.id, scout: data };
  },
});

export const scoutWorkQuery = (scoutId: string) =>
  queryOptions({
    queryKey: ["work", scoutId],
    queryFn: async () => {
      const [r, s, p, d] = await Promise.all([
        supabase.from("responses").select("*").eq("scout_id", scoutId),
        supabase.from("signoffs").select("*").eq("scout_id", scoutId),
        supabase.from("lesson_progress").select("*").eq("scout_id", scoutId),
        supabase.from("code_drafts").select("*").eq("scout_id", scoutId),
      ]);
      for (const x of [r, s, p, d]) if (x.error) throw x.error;
      return { responses: r.data!, signoffs: s.data!, progress: p.data!, drafts: d.data! };
    },
  });

export const rosterQuery = queryOptions({
  queryKey: ["roster"],
  queryFn: async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) throw new Error("Not signed in");
    const sc = await supabase
      .from("scouts")
      .select("*")
      .eq("counselor_id", u.user.id)
      .order("created_at");
    if (sc.error) throw sc.error;
    const ids = (sc.data ?? []).map((s) => s.id);
    if (ids.length === 0)
      return { scouts: [], responses: [], signoffs: [], drafts: [], progress: [] };
    const [r, so, d, p] = await Promise.all([
      supabase
        .from("responses")
        .select("scout_id, question_id, status, answer, updated_at")
        .in("scout_id", ids),
      supabase.from("signoffs").select("scout_id, requirement").in("scout_id", ids),
      supabase.from("code_drafts").select("scout_id, updated_at").in("scout_id", ids),
      supabase
        .from("lesson_progress")
        .select("scout_id, module_id, step, updated_at")
        .in("scout_id", ids),
    ]);
    for (const x of [r, so, d, p]) if (x.error) throw x.error;
    return {
      scouts: sc.data!,
      responses: r.data!,
      signoffs: so.data!,
      drafts: d.data!,
      progress: p.data!,
    };
  },
});
