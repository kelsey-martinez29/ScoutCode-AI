import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { StatusPill } from "@/components/AppHeader";
import { supabase } from "@/integrations/supabase/client";
import {
  ALL_QUESTIONS,
  MODULES,
  activeQuestions,
  requirement6Choice,
} from "@/lib/curriculum/modules";
import { OPTIONAL_LABS, REQUIREMENT_LABS, formatStoredDraft } from "@/lib/curriculum/starters";
import { scoutWorkQuery } from "@/lib/queries";
import { formatScoutInitials } from "@/lib/scout-identity";
import { LastActive } from "@/components/LastActive";
import {
  currentLessonLabel,
  formatLessonPosition,
  lastActivityAt,
  progressForModule,
} from "@/lib/scout-activity";
import type { Tables } from "@/integrations/supabase/types";
import { ScrollHeading } from "@/components/art/ScrollHeading";

export const Route = createFileRoute("/_authenticated/counselor/scout/$scoutId")({
  component: Review,
});

function Review() {
  const { scoutId } = Route.useParams();
  const qc = useQueryClient();
  const scout = useQuery({
    queryKey: ["scout", scoutId],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return null;
      const { data } = await supabase
        .from("scouts")
        .select("*")
        .eq("id", scoutId)
        .eq("counselor_id", u.user.id)
        .maybeSingle();
      return data;
    },
  });
  const work = useQuery(scoutWorkQuery(scoutId));
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["work", scoutId] });
    qc.invalidateQueries({ queryKey: ["roster"] });
  };
  if (scout.isFetched && !scout.data) return <p className="p-10">Scout not found.</p>;
  if (!work.data || !scout.data) return <p className="p-10">Loading…</p>;
  const s = scout.data;
  const signed = new Map(work.data.signoffs.map((x) => [x.requirement, x]));
  const lastActive = lastActivityAt(
    scoutId,
    work.data.responses,
    work.data.drafts,
    work.data.progress,
  );
  const currentPage = currentLessonLabel(work.data.progress, work.data.responses);
  async function toggle(id: string, on: boolean) {
    const r = on
      ? await supabase.from("signoffs").insert({ scout_id: scoutId, requirement: id })
      : await supabase.from("signoffs").delete().eq("scout_id", scoutId).eq("requirement", id);
    if (r.error) toast.error("Couldn't update sign-off");
    refresh();
  }
  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-8">
      <ScrollHeading className="no-print">Review trail</ScrollHeading>
      <div className="no-print flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <h1 className="text-4xl font-bold">
          {formatScoutInitials(s)} {s.account_id} {s.is_demo && "(FICTIONAL DEMO)"}
        </h1>
        <Button size="lg" onClick={() => window.print()}>
          <Printer /> Print / Save as PDF report
        </Button>
      </div>
      <div className="no-print card-paper space-y-1 p-4">
        <p>
          <strong>Last active:</strong> <LastActive at={lastActive} />
        </p>
        <p>
          <strong>Current page:</strong> {currentPage}
        </p>
      </div>
      <div className="hidden print:block">
        <h1 className="text-2xl font-bold">Programming Merit Badge — Progress & Evidence Report</h1>
        <p>
          {formatScoutInitials(s)} · {s.account_id} · Generated {new Date().toLocaleDateString()}.
          Independent learning tool; not an official Scouting America document. Contains only the
          Scout's saved answers and counselor-recorded verifications.
        </p>
      </div>
      {MODULES.map((m) => {
        const active = new Set(activeQuestions(m, work.data!.responses).map((q) => q.id));
        const choice = m.id === "m6" ? requirement6Choice(work.data!.responses) : null;
        const legacyExplain = m.id === "m5" ? signed.get("5d.explain") : undefined;
        const opened = progressForModule(work.data!.progress, m.id);
        return (
          <section key={m.id} className="card-paper space-y-4 p-6">
            <h2 className="text-2xl font-bold">
              {m.number}. {m.title}{" "}
              <span className="text-base text-muted-foreground">({m.reqs.join(", ")})</span>
            </h2>
            {opened && (
              <p className="no-print text-sm text-muted-foreground">
                Current page: {formatLessonPosition(m.id, opened.step, work.data!.responses)}
              </p>
            )}
            {m.id === "m6" && (
              <p className="text-sm text-muted-foreground">
                {choice
                  ? `Scout chose option ${choice}. Questions for the other option are not required.`
                  : "Scout has not chosen 6(a) or 6(b) yet."}
              </p>
            )}
            {m.questions.map((q) => {
              const required = active.has(q.id);
              const suffix = required
                ? ""
                : choice
                  ? " (not required for the chosen option)"
                  : " (waiting on the option choice)";
              return (
                <Answer
                  key={q.id}
                  prompt={`${q.req}: ${q.prompt}${suffix}`}
                  r={work.data!.responses.find((x) => x.question_id === q.id)}
                  onDone={refresh}
                />
              );
            })}
            {m.codeLab &&
              REQUIREMENT_LABS.map((l) => {
                const d = work.data!.drafts.find((x) => x.lab === l.storageLab);
                return (
                  <div key={l.id} className="rounded-lg border p-4">
                    <p className="font-bold">
                      {l.req} Code Lab — {l.language}
                    </p>
                    <pre className="mt-2 max-h-80 overflow-auto whitespace-pre-wrap rounded bg-muted p-3 font-mono text-sm">
                      {formatStoredDraft(l.id, d?.code)}
                    </pre>
                    <p className="mt-2">
                      <strong>Notes:</strong> {d?.explanation || "(none)"}
                    </p>
                  </div>
                );
              })}
            {m.codeLab && (
              <p className="text-sm text-muted-foreground">
                Extra web and SQL practice is optional. Those drafts save in the Scout's browser,
                not as the requirement 5 programs. Older web drafts may still appear in the
                JavaScript slot, and older SQL drafts may still appear in the Lua slot, until the
                Scout saves a new program.
              </p>
            )}
            {m.codeLab &&
              OPTIONAL_LABS.map((l) => (
                <p key={l.id} className="text-sm text-muted-foreground">
                  Optional extra: {l.language}. Not required for 5(a), 5(b), or 5(c).
                </p>
              ))}
            {legacyExplain && (
              <p className="text-sm text-muted-foreground">
                An older sign-off for a separate explanation step is still on file (
                {new Date(legacyExplain.signed_at).toLocaleDateString()}). Explanations are now part
                of each demonstration.
              </p>
            )}
            {m.signoffs.map((so) => {
              const x = signed.get(so.id);
              return (
                <label
                  key={so.id}
                  className="flex items-center gap-3 rounded-lg bg-forest-soft p-3"
                >
                  <Checkbox
                    checked={!!x}
                    onCheckedChange={(v) => toggle(so.id, !!v)}
                    className="no-print"
                  />
                  <span>
                    {x ? "✔" : "☐"} {so.label}
                    {x && ` — verified by counselor ${new Date(x.signed_at).toLocaleDateString()}`}
                  </span>
                </label>
              );
            })}
          </section>
        );
      })}
      <EarlierAnswers responses={work.data.responses} />
      <EarlierModule5Note responses={work.data.responses} />
      <p className="hidden print:block">
        Counselor signature: ______________________ Date: __________ (sign by hand; this app never
        generates signatures)
      </p>
    </main>
  );
}

function EarlierModule5Note({ responses }: { responses: Tables<"responses">[] }) {
  const oldIds = ["5b.q1", "5d.q2", "5c.q1", "5d.q3"];
  const found = responses.filter((row) => oldIds.includes(row.question_id) && row.answer.trim());
  if (found.length === 0) return null;
  return (
    <p className="text-sm text-muted-foreground">
      Older 5(b) and 5(c) answers about a web page or SQL are kept below under Earlier answers. They
      do not count toward the JavaScript and Lua questions. Demo Scouts may still have those older
      answers.
    </p>
  );
}

function EarlierAnswers({ responses }: { responses: Tables<"responses">[] }) {
  const known = new Set(ALL_QUESTIONS.map((q) => q.id));
  const extras = responses.filter((row) => !known.has(row.question_id) && row.answer.trim());
  if (extras.length === 0) return null;
  return (
    <section className="card-paper space-y-3 p-6">
      <h2 className="text-2xl font-bold">Earlier answers kept on file</h2>
      <p className="text-sm text-muted-foreground">
        These prompts are no longer required. They stay here so nothing the Scout wrote is dropped.
      </p>
      {extras.map((row) => (
        <div key={row.id} className="rounded-lg border p-4">
          <p className="font-semibold">{row.question_id}</p>
          <p className="mt-2 whitespace-pre-wrap">{row.answer}</p>
        </div>
      ))}
    </section>
  );
}

function Answer({
  prompt,
  r,
  onDone,
}: {
  prompt: string;
  r?: Tables<"responses"> | undefined;
  onDone: () => void;
}) {
  const [note, setNote] = useState(r?.counselor_note ?? "");
  async function set(status: "approved" | "returned") {
    const { error } = await supabase
      .from("responses")
      .update({ status, counselor_note: note || null })
      .eq("id", r!.id);
    if (error) toast.error("Couldn't save review");
    else toast.success(status === "approved" ? "Approved" : "Returned for revision");
    onDone();
  }
  return (
    <div className="rounded-lg border p-4">
      <div className="flex justify-between gap-4">
        <p className="font-semibold">{prompt}</p>
        {r && <StatusPill status={r.status} label={r.status} />}
      </div>
      <p className="mt-2 whitespace-pre-wrap">
        {r?.answer || <em className="text-muted-foreground">Not answered</em>}
      </p>
      {r?.answer && (
        <div className="no-print mt-3 flex items-end gap-2">
          <Textarea
            rows={2}
            placeholder="Note to Scout (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <Button variant="forest" onClick={() => set("approved")}>
            Approve
          </Button>
          <Button variant="outline" onClick={() => set("returned")}>
            Return
          </Button>
        </div>
      )}
    </div>
  );
}
