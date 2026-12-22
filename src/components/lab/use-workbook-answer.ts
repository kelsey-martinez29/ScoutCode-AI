import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { useAutosave } from "@/hooks/use-autosave";
import { supabase } from "@/integrations/supabase/client";
import type { ResponseStatus } from "@/lib/curriculum/modules";

export function useWorkbookAnswer(
  scoutId: string,
  questionId: string,
  existing: { answer: string; status: ResponseStatus; counselor_note: string | null } | null,
) {
  const qc = useQueryClient();
  const [answer, setAnswer] = useState(existing?.answer ?? "");
  const [status, setStatus] = useState<ResponseStatus>(existing?.status ?? "draft");
  const locked = status === "approved";

  const save = async (value: string) => {
    const { error } = await supabase
      .from("responses")
      .upsert(
        { scout_id: scoutId, question_id: questionId, answer: value, status: "draft" },
        { onConflict: "scout_id,question_id" },
      );
    if (error) throw error;
    setStatus("draft");
    await qc.invalidateQueries({ queryKey: ["work", scoutId] });
  };

  const { state, flush } = useAutosave(answer, save, { enabled: !locked });

  async function submit() {
    try {
      await flush();
      const { error } = await supabase
        .from("responses")
        .upsert(
          { scout_id: scoutId, question_id: questionId, answer, status: "submitted" },
          { onConflict: "scout_id,question_id" },
        );
      if (error) throw error;
      setStatus("submitted");
      await qc.invalidateQueries({ queryKey: ["work", scoutId] });
      toast.success("Sent to your counselor for review.");
    } catch {
      toast.error("Couldn't send. Your explanation is still here — try again.");
    }
  }

  return {
    answer,
    setAnswer,
    status,
    note: existing?.counselor_note ?? null,
    state,
    submit,
  };
}
