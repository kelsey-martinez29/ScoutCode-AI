import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Code2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { StatusPill } from "@/components/AppHeader";
import { MODULES, STATUS_LABEL, activeQuestions, moduleStatus } from "@/lib/curriculum/modules";
import { meQuery, scoutWorkQuery } from "@/lib/queries";
import { formatScoutInitials } from "@/lib/scout-identity";
import { ScrollHeading } from "@/components/art/ScrollHeading";
import { CampfireBanner } from "@/components/art/TrailDecor";

export const Route = createFileRoute("/_authenticated/scout/")({
  head: () => ({
    meta: [
      { title: "My modules — ScoutCode AI" },
      { name: "description", content: "Pick a module and keep going." },
    ],
  }),
  component: ScoutHome,
});

function ScoutHome() {
  const me = useQuery(meQuery);
  const id = me.data?.userId;
  const work = useQuery({ ...scoutWorkQuery(id ?? ""), enabled: !!id });
  if (!work.data || !me.data) return <p className="p-10">Loading your work…</p>;
  const signed = new Set(work.data.signoffs.map((s) => s.requirement));
  const questionsFor = (mid: string) =>
    activeQuestions(
      MODULES.find((item) => item.id === mid)!,
      work.data!.responses,
    );
  const answered = (mid: string) =>
    questionsFor(mid).filter((q) =>
      work.data!.responses.find((r) => r.question_id === q.id && r.answer.trim()),
    ).length;
  const totalQ = MODULES.reduce((n, m) => n + questionsFor(m.id).length, 0);
  const totalA = MODULES.reduce((n, m) => n + answered(m.id), 0);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
      <CampfireBanner alt="A scoutmaster and three teens review a flowchart journal and laptop beside a campfire lantern." />
      <ScrollHeading className="mb-6">Trail map</ScrollHeading>
      <div className="mb-8 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        <div>
          <h1 className="text-4xl font-bold">
            Hi, {me.data.scout ? formatScoutInitials(me.data.scout) : "Scout"}!
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Pick up where you left off. Everything saves automatically.
          </p>
        </div>
        <div className="w-full md:w-80">
          <p className="mb-2 text-sm font-semibold">
            {totalA} of {totalQ} questions answered
          </p>
          <Progress value={(totalA / totalQ) * 100} className="h-3" />
        </div>
      </div>
      <div className="mb-8 grid gap-3 sm:grid-cols-3">
        <Link to="/scout/start" className="card-paper p-4 font-semibold hover:bg-muted">
          Start here
        </Link>
        <Link to="/scout/glossary" className="card-paper p-4 font-semibold hover:bg-muted">
          Glossary
        </Link>
        <Link to="/scout/resources" className="card-paper p-4 font-semibold hover:bg-muted">
          Resources
        </Link>
      </div>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {MODULES.map((m) => {
          const st = moduleStatus(m, work.data!.responses, signed);
          const questions = questionsFor(m.id);
          const a = answered(m.id);
          return (
            <article key={m.id} className="card-paper flex flex-col p-6">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-display text-sm font-bold text-forest">
                  Requirement {m.reqs.join(", ")}
                </span>
                <StatusPill status={st} label={STATUS_LABEL[st]} />
              </div>
              <h2 className="text-2xl font-bold">
                {m.number}. {m.title}
              </h2>
              <p className="mt-2 flex-1 text-muted-foreground">{m.summary}</p>
              <div className="mt-5">
                <p className="mb-1 text-sm">
                  {a}/{questions.length} answered
                </p>
                <Progress
                  value={questions.length ? (a / questions.length) * 100 : 0}
                  className="h-2"
                />
              </div>
              <Button asChild size="lg" className="mt-5 w-full">
                <Link to="/scout/module/$moduleId" params={{ moduleId: m.id }}>
                  {a === 0 ? "Start lesson" : "Continue"} <ArrowRight />
                </Link>
              </Button>
              {m.codeLab && (
                <Button asChild variant="forest" size="lg" className="mt-3 w-full">
                  <Link to="/scout/lab">
                    <Code2 /> Open Code Lab
                  </Link>
                </Button>
              )}
            </article>
          );
        })}
      </div>
    </main>
  );
}
