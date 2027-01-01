import { createFileRoute, Link } from "@tanstack/react-router";
import { GLOSSARY } from "@/lib/curriculum/reference";
import { ScrollHeading } from "@/components/art/ScrollHeading";

export const Route = createFileRoute("/_authenticated/scout/glossary")({
  head: () => ({
    meta: [
      { title: "Glossary — ScoutCode AI" },
      { name: "description", content: "Programming terms for the merit badge." },
    ],
  }),
  component: GlossaryPage,
});

function GlossaryPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-8">
      <ScrollHeading className="mb-4">Programming terms</ScrollHeading>
      <h1 className="text-4xl font-bold">Glossary</h1>
      <p className="mt-3 text-lg text-muted-foreground">
        Short definitions in our own words for the terms in the pamphlet glossary. This page is for
        reference. It is not a separate requirement.
      </p>
      <dl className="mt-8 space-y-4">
        {GLOSSARY.map((entry) => (
          <div key={entry.term} className="card-paper p-5">
            <dt className="font-display text-xl font-bold">{entry.term}</dt>
            <dd className="mt-2 text-lg">{entry.definition}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-8 text-xs text-muted-foreground">Traces to pamphlet pp. 90–91.</p>
      <p className="mt-4">
        <Link to="/scout" className="font-semibold text-forest underline">
          Back to my modules
        </Link>
      </p>
    </main>
  );
}
