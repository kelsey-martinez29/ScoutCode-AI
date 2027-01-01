import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { StatusPill } from "@/components/AppHeader";
import { MODULES, ALL_QUESTIONS, STATUS_LABEL, moduleStatus } from "@/lib/curriculum/modules";
import { rosterQuery } from "@/lib/queries";
import { MAX_SCOUTS_PER_COUNSELOR } from "@/lib/roster-limit";
import {
  createDemoRoster,
  createScout,
  deleteScout,
  resetScoutPin,
  setScoutActive,
} from "@/lib/roster.functions";
import { formatScoutInitials, formatScoutLabel } from "@/lib/scout-identity";
import { LastActive } from "@/components/LastActive";
import { currentLessonLabel, lastActivityAt } from "@/lib/scout-activity";
import { ScrollHeading } from "@/components/art/ScrollHeading";
import { EmptyTrail } from "@/components/art/TrailDecor";

export const Route = createFileRoute("/_authenticated/counselor/")({ component: Roster });

type Cred = { accountId: string; pin: string; name: string };

function Roster() {
  const q = useQuery(rosterQuery);
  const qc = useQueryClient();
  const create = useServerFn(createScout),
    demo = useServerFn(createDemoRoster),
    reset = useServerFn(resetScoutPin),
    active = useServerFn(setScoutActive),
    remove = useServerFn(deleteScout);
  const [creds, setCreds] = useState<Cred[]>([]);
  const [first, setFirst] = useState("");
  const [middle, setMiddle] = useState("");
  const [last, setLast] = useState("");
  const [pin, setPin] = useState("");
  const [pendingDelete, setPendingDelete] = useState<{
    id: string;
    first_initial: string;
    middle_initial: string | null;
    last_initial: string;
    account_id: string;
  } | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: ["roster"] });
  const run = async (p: Promise<{ ok: boolean; error?: string; credentials?: Cred[] }>) => {
    try {
      const r = await p;
      if (!r.ok) toast.error(r.error ?? "Failed");
      else if (r.credentials) setCreds(r.credentials);
      refresh();
    } catch {
      toast.error("Action failed");
    }
  };
  function exportCsv() {
    const d = q.data!;
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const rows = [["scout", "account_id", "question", "prompt", "status", "answer"].join(",")];
    for (const r of d.responses) {
      const s = d.scouts.find((x) => x.id === r.scout_id);
      const prompt =
        ALL_QUESTIONS.find((q) => q.id === r.question_id)?.prompt ?? "(earlier prompt)";
      rows.push(
        [
          esc(s ? formatScoutInitials(s) : ""),
          s?.account_id ?? "",
          r.question_id,
          esc(prompt),
          r.status,
          esc(r.answer),
        ].join(","),
      );
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv" }));
    a.download = "scoutcode-answers.csv";
    a.click();
  }
  if (!q.data) return <p className="p-10">Loading roster…</p>;
  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-8">
      <ScrollHeading>Counselor desk</ScrollHeading>
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <h1 className="text-4xl font-bold">
          Roster ({q.data.scouts.length}/{MAX_SCOUTS_PER_COUNSELOR})
        </h1>
        <div className="flex flex-wrap gap-3">
          <Button size="lg" variant="outline" onClick={exportCsv}>
            Export answers (CSV)
          </Button>
          <Button size="lg" variant="forest" onClick={() => run(demo())}>
            Add FICTIONAL demo Scouts
          </Button>
        </div>
      </div>
      {creds.length > 0 && (
        <div className="card-paper border-amber p-6">
          <p className="mb-3 font-bold">
            New PINs — shown ONCE. Print or copy now. PINs are stored only as secure hashes.
          </p>
          <ul className="grid grid-cols-2 gap-2 font-mono">
            {creds.map((c) => (
              <li key={c.accountId}>
                {c.name}: PIN {c.pin} · {c.accountId}
              </li>
            ))}
          </ul>
          <Button className="mt-4" size="sm" onClick={() => setCreds([])}>
            I've saved these — hide
          </Button>
        </div>
      )}
      <form
        className="card-paper flex flex-wrap items-end gap-3 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          run(
            create({
              data: {
                firstInitial: first,
                middleInitial: middle,
                lastInitial: last,
                isDemo: false,
                pin: pin || undefined,
              },
            }),
          );
          setFirst("");
          setMiddle("");
          setLast("");
          setPin("");
        }}
      >
        <div className="w-24">
          <label className="text-sm">First initial</label>
          <Input value={first} maxLength={1} onChange={(e) => setFirst(e.target.value)} required />
        </div>
        <div className="w-28">
          <label className="text-sm">Middle initial</label>
          <Input value={middle} maxLength={1} onChange={(e) => setMiddle(e.target.value)} />
        </div>
        <div className="w-24">
          <label className="text-sm">Last initial</label>
          <Input value={last} maxLength={1} onChange={(e) => setLast(e.target.value)} required />
        </div>
        <div className="w-28">
          <label className="text-sm">PIN (optional)</label>
          <Input
            value={pin}
            maxLength={4}
            inputMode="numeric"
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
            placeholder="auto"
          />
        </div>
        <Button type="submit" size="lg">
          Create Scout account
        </Button>
        <p className="w-full text-xs text-muted-foreground">
          Enter initials only — for example A.Q. or A.M.Q. Do not enter a Scout's name or any other
          identifying information. Leave PIN blank to generate one. Account IDs stay visible here so
          you can tell Scouts with the same initials apart.
        </p>
      </form>
      {q.data.scouts.length === 0 && (
        <EmptyTrail kind="lantern">
          <p className="text-muted-foreground">
            No Scouts on this roster yet. Create an account above, or add fictional demo Scouts to try
            the review flow.
          </p>
        </EmptyTrail>
      )}
      <div className="overflow-x-auto">
        <table className="card-paper w-full text-left">
          <thead>
            <tr className="border-b">
              {[
                "Scout",
                "Account",
                "Last active",
                "Current page",
                ...MODULES.map((m) => `M${m.number}`),
                "Answered",
                "",
              ].map((h) => (
                <th key={h} className="p-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {q.data.scouts.map((s) => {
              const rs = q.data!.responses.filter((r) => r.scout_id === s.id) as never[];
              const so = new Set(
                q.data!.signoffs.filter((x) => x.scout_id === s.id).map((x) => x.requirement),
              );
              const lastActive = lastActivityAt(
                s.id,
                q.data!.responses,
                q.data!.drafts,
                q.data!.progress,
              );
              const currentPage = currentLessonLabel(
                q.data!.progress.filter((row) => row.scout_id === s.id),
                q.data!.responses.filter((row) => row.scout_id === s.id),
              );
              return (
                <tr key={s.id} className="border-b">
                  <td className="p-3 font-bold">
                    {formatScoutInitials(s)}{" "}
                    {s.is_demo && <span className="text-xs text-amber-foreground">FICTIONAL</span>}
                    {!s.active && " (disabled)"}
                  </td>
                  <td className="p-3 font-mono text-sm">{s.account_id}</td>
                  <td className="p-3 text-sm whitespace-nowrap">
                    <LastActive at={lastActive} />
                  </td>
                  <td className="max-w-56 p-3 text-sm">{currentPage}</td>
                  {MODULES.map((m) => {
                    const st = moduleStatus(m, rs, so);
                    return (
                      <td key={m.id} className="p-2">
                        <StatusPill status={st} label={STATUS_LABEL[st]} />
                      </td>
                    );
                  })}
                  <td className="p-3">
                    {(rs as { answer: string }[]).filter((r) => r.answer.trim()).length}/
                    {ALL_QUESTIONS.length}
                  </td>
                  <td className="flex flex-wrap gap-2 p-3">
                    <Button asChild size="sm">
                      <Link to="/counselor/scout/$scoutId" params={{ scoutId: s.id }}>
                        Review
                      </Link>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        confirm("Issue a new PIN? The old one stops working.") &&
                        run(reset({ data: { scoutId: s.id } }))
                      }
                    >
                      Reset PIN
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => run(active({ data: { scoutId: s.id, active: !s.active } }))}
                    >
                      {s.active ? "Disable" : "Enable"}
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => setPendingDelete(s)}>
                      Delete
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <AlertDialog open={!!pendingDelete} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this Scout account?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDelete
                ? `Permanently delete ${formatScoutLabel(pendingDelete)} and all their answers and sign-offs? This can't be undone.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!pendingDelete) return;
                void run(remove({ data: { scoutId: pendingDelete.id } }));
                setPendingDelete(null);
              }}
            >
              Delete permanently
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
