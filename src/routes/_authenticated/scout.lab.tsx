import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PythonLab } from "@/components/lab/PythonLab";
import { JavaScriptLab } from "@/components/lab/JavaScriptLab";
import { LuaLab } from "@/components/lab/LuaLab";
import { SqlLab } from "@/components/lab/SqlLab";
import { WebLab } from "@/components/lab/WebLab";
import { useWorkbookAnswer } from "@/components/lab/use-workbook-answer";
import { useAutosave } from "@/hooks/use-autosave";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { questionById, type ResponseStatus } from "@/lib/curriculum/modules";
import { backupLegacyDraft, readLocalDraft, writeLocalDraft } from "@/lib/curriculum/draft-storage";
import {
  OPTIONAL_LABS,
  REQUIREMENT_LABS,
  isLegacyWebDraft,
  looksLikeJavaScriptDraft,
  looksLikeSqlDraft,
  parseWebDraft,
  serializeWebDraft,
  type JavaScriptLabMeta,
  type LocalDraftKey,
  type LuaLabMeta,
  type PythonLabMeta,
  type SqlLabMeta,
  type StorageLab,
  type WebFiles,
  type WebLabMeta,
} from "@/lib/curriculum/starters";
import { meQuery, scoutWorkQuery } from "@/lib/queries";
import { ScrollHeading } from "@/components/art/ScrollHeading";
import { CampfireBanner } from "@/components/art/TrailDecor";

export const Route = createFileRoute("/_authenticated/scout/lab")({
  head: () => ({
    meta: [
      { title: "Code Lab — ScoutCode AI" },
      {
        name: "description",
        content:
          "Run Python, JavaScript, and Lua in your browser, with optional web and SQL practice.",
      },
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
  const python = REQUIREMENT_LABS[0];
  const javascript = REQUIREMENT_LABS[1];
  const lua = REQUIREMENT_LABS[2];
  const web = OPTIONAL_LABS[0];
  const sql = OPTIONAL_LABS[1];
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
      <CampfireBanner />
      <ScrollHeading className="mb-4">Campfire workshop</ScrollHeading>
      <h1 className="text-4xl font-bold">Code Lab</h1>
      <p className="mt-2 max-w-3xl text-lg text-muted-foreground">
        Requirements 5(a), 5(b), and 5(c). Each program takes input, makes a decision, and shows
        output. Your code runs in this browser only. Web and SQL tabs are extra practice.
      </p>
      <Tabs defaultValue="python" className="mt-6">
        <TabsList className="h-auto flex-wrap">
          {REQUIREMENT_LABS.map((lab) => (
            <TabsTrigger key={lab.id} value={lab.id} className="h-12 px-4 text-base">
              {lab.req} · {lab.language}
            </TabsTrigger>
          ))}
          {OPTIONAL_LABS.map((lab) => (
            <TabsTrigger key={lab.id} value={lab.id} className="h-12 px-4 text-base">
              Extra · {lab.language}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="python" forceMount className="data-[state=inactive]:hidden">
          <PythonPane
            scoutId={sid}
            meta={python}
            draft={drafts.find((item) => item.lab === "python")}
            response={responses.find((item) => item.question_id === "5d.q1")}
          />
        </TabsContent>
        <TabsContent value="javascript" forceMount className="data-[state=inactive]:hidden">
          <JavaScriptPane
            scoutId={sid}
            meta={javascript}
            draft={drafts.find((item) => item.lab === "scratch")}
            response={responses.find((item) => item.question_id === javascript.explainQuestionId)}
          />
        </TabsContent>
        <TabsContent value="lua" forceMount className="data-[state=inactive]:hidden">
          <LuaPane
            scoutId={sid}
            meta={lua}
            draft={drafts.find((item) => item.lab === "lua")}
            response={responses.find((item) => item.question_id === lua.explainQuestionId)}
          />
        </TabsContent>
        <TabsContent value="web" forceMount className="data-[state=inactive]:hidden">
          <WebPane
            scoutId={sid}
            meta={web}
            legacyServerCode={drafts.find((item) => item.lab === "scratch")?.code ?? ""}
          />
        </TabsContent>
        <TabsContent value="sql" forceMount className="data-[state=inactive]:hidden">
          <SqlPane
            scoutId={sid}
            meta={sql}
            legacyServerCode={drafts.find((item) => item.lab === "lua")?.code ?? ""}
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
  localKey: LocalDraftKey,
  storageLab: StorageLab | null,
  code: string,
  notes: string,
  enabled: boolean,
  previousServerCode: string,
) {
  const qc = useQueryClient();
  const backedUp = useRef(false);
  const payload = useMemo(() => ({ code, explanation: notes }), [code, notes]);
  useEffect(() => {
    writeLocalDraft(scoutId, localKey, payload);
  }, [scoutId, localKey, payload]);
  return useAutosave(
    payload,
    async (value) => {
      if (!storageLab) return;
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
  const { state } = useDraftSaver(scoutId, "python", "python", code, notes, true, serverCode);
  const explain = useWorkbookAnswer(scoutId, meta.explainQuestionId!, responseSnapshot(response));
  const prompt = questionById(meta.explainQuestionId!)?.prompt ?? "Explain the Python program";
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

function JavaScriptPane({
  scoutId,
  meta,
  draft,
  response,
}: {
  scoutId: string;
  meta: JavaScriptLabMeta;
  draft: Tables<"code_drafts"> | undefined;
  response: Tables<"responses"> | undefined;
}) {
  const serverCode = draft?.code ?? "";
  const leftoverWeb =
    !!parseWebDraft(serverCode) ||
    (isLegacyWebDraft(serverCode) && !looksLikeJavaScriptDraft(serverCode));
  const local = readLocalDraft(scoutId, "scratch");
  const localIsJs = !!local?.code && looksLikeJavaScriptDraft(local.code);
  const [code, setCode] = useState(() => {
    if (serverCode.trim() && !leftoverWeb) return serverCode;
    if (localIsJs) return local!.code;
    return meta.starter;
  });
  const [notes, setNotes] = useState(() => {
    if (serverCode.trim() && !leftoverWeb) return draft?.explanation ?? "";
    return localIsJs ? (local?.explanation ?? "") : "";
  });
  const [allowSave, setAllowSave] = useState(!leftoverWeb);
  const { state } = useDraftSaver(
    scoutId,
    "scratch",
    "scratch",
    code,
    notes,
    allowSave,
    leftoverWeb ? serverCode : serverCode,
  );
  const explain = useWorkbookAnswer(scoutId, meta.explainQuestionId!, responseSnapshot(response));
  return (
    <JavaScriptLab
      meta={meta}
      code={code}
      notes={notes}
      onCode={(value) => {
        setAllowSave(true);
        setCode(value);
      }}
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
      explainPrompt={
        questionById(meta.explainQuestionId!)?.prompt ?? "Explain the JavaScript program"
      }
      banner={
        leftoverWeb
          ? "An older web or Scratch draft is still saved in this slot. This editor will not replace it until you edit or reset. A copy of that older draft stays in this browser after the first save. Extra web practice is on the Extra · HTML, CSS, and JavaScript tab."
          : null
      }
    />
  );
}

function LuaPane({
  scoutId,
  meta,
  draft,
  response,
}: {
  scoutId: string;
  meta: LuaLabMeta;
  draft: Tables<"code_drafts"> | undefined;
  response: Tables<"responses"> | undefined;
}) {
  const serverCode = draft?.code ?? "";
  const leftoverSql = looksLikeSqlDraft(serverCode);
  const local = readLocalDraft(scoutId, "lua");
  const localIsLua = !!local?.code.trim() && !looksLikeSqlDraft(local.code);
  const [code, setCode] = useState(() => {
    if (serverCode.trim() && !leftoverSql) return serverCode;
    if (localIsLua) return local!.code;
    return meta.starter;
  });
  const [notes, setNotes] = useState(() => {
    if (serverCode.trim() && !leftoverSql) return draft?.explanation ?? "";
    return localIsLua ? (local?.explanation ?? "") : "";
  });
  const [allowSave, setAllowSave] = useState(!leftoverSql);
  const { state } = useDraftSaver(scoutId, "lua", "lua", code, notes, allowSave, serverCode);
  const explain = useWorkbookAnswer(scoutId, meta.explainQuestionId!, responseSnapshot(response));
  return (
    <LuaLab
      meta={meta}
      code={code}
      notes={notes}
      onCode={(value) => {
        setAllowSave(true);
        setCode(value);
      }}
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
      explainPrompt={questionById(meta.explainQuestionId!)?.prompt ?? "Explain the Lua program"}
      banner={
        leftoverSql
          ? "An older SQL draft is still saved in this slot. This editor will not replace it until you edit or reset. A copy of that older draft stays in this browser after the first save. Extra SQL practice is on the Extra · SQL tab."
          : null
      }
    />
  );
}

function WebPane({
  scoutId,
  meta,
  legacyServerCode,
}: {
  scoutId: string;
  meta: WebLabMeta;
  legacyServerCode: string;
}) {
  const local = readLocalDraft(scoutId, "web-optional");
  const leftover = parseWebDraft(legacyServerCode);
  const [files, setFiles] = useState<WebFiles>(() => {
    return parseWebDraft(local?.code) ?? leftover ?? meta.starter;
  });
  const [notes, setNotes] = useState(local?.explanation ?? "");
  const { state } = useDraftSaver(
    scoutId,
    "web-optional",
    null,
    serializeWebDraft(files),
    notes,
    true,
    "",
  );
  return (
    <WebLab
      meta={meta}
      files={files}
      legacyNote="This tab is extra practice. Requirement 5(b) is the standalone JavaScript lab. Extra web drafts save in this browser."
      onFiles={setFiles}
      notes={notes}
      onNotes={setNotes}
      notesState={state}
      explain=""
      explainStatus="draft"
      explainNote={null}
      onExplain={() => {}}
      onSubmitExplain={() => {}}
      explainState="idle"
      explainPrompt="Optional practice"
      showExplain={false}
    />
  );
}

function SqlPane({
  scoutId,
  meta,
  legacyServerCode,
}: {
  scoutId: string;
  meta: SqlLabMeta;
  legacyServerCode: string;
}) {
  const local = readLocalDraft(scoutId, "sql-optional");
  const leftover = looksLikeSqlDraft(legacyServerCode) ? legacyServerCode : "";
  const [code, setCode] = useState(local?.code.trim() ? local.code : leftover || meta.starter);
  const [notes, setNotes] = useState(local?.explanation ?? "");
  const { state } = useDraftSaver(scoutId, "sql-optional", null, code, notes, true, "");
  return (
    <div className="space-y-4">
      <p className="rounded-xl bg-muted p-4 text-sm">
        This tab is extra practice. Requirement 5(c) is the Lua lab. Extra SQL drafts save in this
        browser.
      </p>
      <SqlLab
        meta={meta}
        code={code}
        onCode={setCode}
        notes={notes}
        onNotes={setNotes}
        notesState={state}
        explain=""
        explainStatus="draft"
        explainNote={null}
        onExplain={() => {}}
        onSubmitExplain={() => {}}
        explainState="idle"
        explainPrompt="Optional practice"
        showExplain={false}
      />
    </div>
  );
}
