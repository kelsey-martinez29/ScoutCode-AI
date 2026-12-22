import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PythonLab } from "@/components/lab/PythonLab";
import { SqlLab } from "@/components/lab/SqlLab";
import { WebLab } from "@/components/lab/WebLab";
import { useWorkbookAnswer } from "@/components/lab/use-workbook-answer";
import { useAutosave } from "@/hooks/use-autosave";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { questionById, type ResponseStatus } from "@/lib/curriculum/modules";
import { backupLegacyDraft, readLocalDraft, writeLocalDraft } from "@/lib/curriculum/draft-storage";
import {
  LABS,
  isLegacyWebDraft,
  parseWebDraft,
  serializeWebDraft,
  type PythonLabMeta,
  type SqlLabMeta,
  type StorageLab,
  type WebFiles,
  type WebLabMeta,
} from "@/lib/curriculum/starters";
import { meQuery, scoutWorkQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/scout/lab")({
  head: () => ({
    meta: [
      { title: "Code Lab — ScoutCode AI" },
      { name: "description", content: "Run Python, HTML/CSS/JavaScript, and SQL in your browser." },
    ],
  }),
  component: Lab,
});

function Lab() {
  const me = useQuery(meQuery);
  const sid = me.data?.userId;
  const work = useQuery({ ...scoutWorkQuery(sid ?? ""), enabled: !!sid });
  if (!work.data || !sid) return <p className="p-10">Loading Code Lab…</p>;
  const drafts = work.data.drafts;
  const responses = work.data.responses;
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
      <h1 className="text-4xl font-bold">Code Lab</h1>
      <p className="mt-2 max-w-3xl text-lg text-muted-foreground">
        Requirements 5(a), 5(b), and 5(c). Each program takes input, makes a decision, and shows
        output. Your code runs in this browser only.
      </p>
      <Tabs defaultValue="python" className="mt-6">
        <TabsList className="h-auto flex-wrap">
          {LABS.map((lab) => (
            <TabsTrigger key={lab.id} value={lab.id} className="h-12 px-4 text-base">
              {lab.req} · {lab.language}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="python" forceMount className="data-[state=inactive]:hidden">
          <PythonPane
            scoutId={sid}
            meta={LABS[0]}
            draft={drafts.find((item) => item.lab === "python")}
            response={responses.find((item) => item.question_id === "5d.q1")}
          />
        </TabsContent>
        <TabsContent value="web" forceMount className="data-[state=inactive]:hidden">
          <WebPane
            scoutId={sid}
            meta={LABS[1]}
            draft={drafts.find((item) => item.lab === "scratch")}
            response={responses.find((item) => item.question_id === "5d.q2")}
          />
        </TabsContent>
        <TabsContent value="sql" forceMount className="data-[state=inactive]:hidden">
          <SqlPane
            scoutId={sid}
            meta={LABS[2]}
            draft={drafts.find((item) => item.lab === "lua")}
            response={responses.find((item) => item.question_id === "5d.q3")}
          />
        </TabsContent>
      </Tabs>
    </main>
  );
}

function responseSnapshot(row: Tables<"responses"> | undefined) {
  if (!row) return null;
  return {
    answer: row.answer,
    status: row.status as ResponseStatus,
    counselor_note: row.counselor_note,
  };
}

function useDraftSaver(
  scoutId: string,
  storageLab: StorageLab,
  code: string,
  notes: string,
  enabled: boolean,
  previousServerCode: string,
) {
  const qc = useQueryClient();
  const backedUp = useRef(false);
  const payload = useMemo(() => ({ code, explanation: notes }), [code, notes]);
  useEffect(() => {
    writeLocalDraft(scoutId, storageLab, payload);
  }, [scoutId, storageLab, payload]);
  return useAutosave(
    payload,
    async (value) => {
      if (!backedUp.current && previousServerCode.trim() && previousServerCode !== value.code) {
        backupLegacyDraft(scoutId, storageLab, previousServerCode);
        backedUp.current = true;
      }
      const { error } = await supabase.from("code_drafts").upsert(
        {
          scout_id: scoutId,
          lab: storageLab,
          code: value.code,
          explanation: value.explanation,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "scout_id,lab" },
      );
      if (error) throw error;
      await qc.invalidateQueries({ queryKey: ["work", scoutId] });
    },
    { enabled },
  );
}

function PythonPane({
  scoutId,
  meta,
  draft,
  response,
}: {
  scoutId: string;
  meta: PythonLabMeta;
  draft: Tables<"code_drafts"> | undefined;
  response: Tables<"responses"> | undefined;
}) {
  const serverCode = draft?.code ?? "";
  const local = readLocalDraft(scoutId, "python");
  const [code, setCode] = useState(serverCode.trim() ? serverCode : local?.code || meta.starter);
  const [notes, setNotes] = useState(
    serverCode.trim() ? (draft?.explanation ?? "") : (local?.explanation ?? ""),
  );
  const { state } = useDraftSaver(scoutId, "python", code, notes, true, serverCode);
  const explain = useWorkbookAnswer(scoutId, meta.explainQuestionId, responseSnapshot(response));
  const prompt = questionById(meta.explainQuestionId)?.prompt ?? "Explain the Python program";
  return (
    <PythonLab
      meta={meta}
      code={code}
      notes={notes}
      onCode={setCode}
      onNotes={setNotes}
      notesState={state}
      explain={explain.answer}
      explainStatus={explain.status}
      explainNote={explain.note}
      onExplain={explain.setAnswer}
      onSubmitExplain={() => void explain.submit()}
      explainState={explain.state}
      explainPrompt={prompt}
    />
  );
}

function WebPane({
  scoutId,
  meta,
  draft,
  response,
}: {
  scoutId: string;
  meta: WebLabMeta;
  draft: Tables<"code_drafts"> | undefined;
  response: Tables<"responses"> | undefined;
}) {
  const serverCode = draft?.code ?? "";
  const legacy = isLegacyWebDraft(serverCode);
  const local = readLocalDraft(scoutId, "scratch");
  const [files, setFiles] = useState<WebFiles>(() => {
    return parseWebDraft(serverCode) ?? parseWebDraft(local?.code) ?? meta.starter;
  });
  const [notes, setNotes] = useState(
    legacy ? (local?.explanation ?? "") : (draft?.explanation ?? local?.explanation ?? ""),
  );
  const [allowSave, setAllowSave] = useState(!legacy);
  const { state } = useDraftSaver(
    scoutId,
    "scratch",
    serializeWebDraft(files),
    notes,
    allowSave,
    legacy ? serverCode : serverCode,
  );
  const explain = useWorkbookAnswer(scoutId, meta.explainQuestionId, responseSnapshot(response));
  return (
    <WebLab
      meta={meta}
      files={files}
      legacyNote={
        legacy
          ? "An older Scratch draft is still saved. This editor will not replace it until you edit or reset. A copy of that older draft stays in this browser."
          : null
      }
      onFiles={(next) => {
        setAllowSave(true);
        setFiles(next);
      }}
      notes={notes}
      onNotes={(value) => {
        setAllowSave(true);
        setNotes(value);
      }}
      notesState={state}
      explain={explain.answer}
      explainStatus={explain.status}
      explainNote={explain.note}
      onExplain={explain.setAnswer}
      onSubmitExplain={() => void explain.submit()}
      explainState={explain.state}
      explainPrompt={questionById(meta.explainQuestionId)?.prompt ?? "Explain the web program"}
    />
  );
}

function SqlPane({
  scoutId,
  meta,
  draft,
  response,
}: {
  scoutId: string;
  meta: SqlLabMeta;
  draft: Tables<"code_drafts"> | undefined;
  response: Tables<"responses"> | undefined;
}) {
  const serverCode = draft?.code ?? "";
  const local = readLocalDraft(scoutId, "lua");
  const [code, setCode] = useState(serverCode.trim() ? serverCode : local?.code || meta.starter);
  const [notes, setNotes] = useState(
    serverCode.trim() ? (draft?.explanation ?? "") : (local?.explanation ?? ""),
  );
  const { state } = useDraftSaver(scoutId, "lua", code, notes, true, serverCode);
  const explain = useWorkbookAnswer(scoutId, meta.explainQuestionId, responseSnapshot(response));
  const maybeLua = /\blocal\b|\bfunction\b/.test(code) && !/\bselect\b/i.test(code);
  return (
    <div className="space-y-4">
      {maybeLua && (
        <p className="rounded-xl bg-amber-soft p-4 text-sm text-amber-foreground">
          This draft may be an older Lua program. Reset loads the SQL starter. When you save a
          change, a copy of the previous text stays in this browser.
        </p>
      )}
      <SqlLab
        meta={meta}
        code={code}
        onCode={setCode}
        notes={notes}
        onNotes={setNotes}
        notesState={state}
        explain={explain.answer}
        explainStatus={explain.status}
        explainNote={explain.note}
        onExplain={explain.setAnswer}
        onSubmitExplain={() => void explain.submit()}
        explainState={explain.state}
        explainPrompt={questionById(meta.explainQuestionId)?.prompt ?? "Explain the SQL program"}
      />
    </div>
  );
}
