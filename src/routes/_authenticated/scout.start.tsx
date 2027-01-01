import { createFileRoute, Link } from "@tanstack/react-router";
import { INTRO_SECTIONS, TEMPERATURE_COMPARE } from "@/lib/curriculum/reference";
import { ScrollHeading } from "@/components/art/ScrollHeading";

export const Route = createFileRoute("/_authenticated/scout/start")({
  head: () => ({
    meta: [
      { title: "Start here — ScoutCode AI" },
      { name: "description", content: "Introduction to the Programming merit badge." },
    ],
  }),
  component: StartHere,
});

function StartHere() {
  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-8">
      <ScrollHeading>Start here</ScrollHeading>
      <h1 className="text-4xl font-bold">The code behind the screen</h1>
      <p className="text-lg text-muted-foreground">
        Read this once, then work through the six modules. It is orientation for every requirement,
        not an extra one.
      </p>
      {INTRO_SECTIONS.map((section) => (
        <section key={section.title} className="card-paper p-6 sm:p-8">
          <h2 className="text-2xl font-bold">{section.title}</h2>
          <div className="mt-4 space-y-3 text-lg">
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          {section.tip && (
            <p className="mt-4 rounded-xl bg-forest-soft p-4 text-sm">{section.tip}</p>
          )}
          <p className="mt-4 text-xs text-muted-foreground">Traces to {section.trace}</p>
        </section>
      ))}
      <section className="card-paper p-6 sm:p-8">
        <h2 className="text-2xl font-bold">One task, three languages</h2>
        <p className="mt-3 text-lg">
          Each snippet reads a Fahrenheit temperature and decides whether it counts as cold. The
          Code Lab versions are the ones you will run.
        </p>
        <div className="mt-4 grid gap-4">
          {TEMPERATURE_COMPARE.map((sample) => (
            <div key={sample.language}>
              <p className="font-bold">{sample.language}</p>
              <pre className="campfire-pane mt-2 overflow-auto rounded-sm p-3 font-mono text-sm">
                {sample.code}
              </pre>
            </div>
          ))}
        </div>
      </section>
      <p>
        <Link to="/scout" className="font-semibold text-forest underline">
          Back to my modules
        </Link>
      </p>
    </main>
  );
}
