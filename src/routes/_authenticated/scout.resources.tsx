import { createFileRoute, Link } from "@tanstack/react-router";
import {
  PERMISSION_NOTE,
  RELATED_PAMPHLETS,
  RESOURCE_BOOKS,
  RESOURCE_LINKS,
} from "@/lib/curriculum/reference";
import { ScrollHeading } from "@/components/art/ScrollHeading";

export const Route = createFileRoute("/_authenticated/scout/resources")({
  head: () => ({
    meta: [
      { title: "Resources — ScoutCode AI" },
      { name: "description", content: "Links and books named for the Programming merit badge." },
    ],
  }),
  component: ResourcesPage,
});

function ResourcesPage() {
  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-8">
      <ScrollHeading>Programming resources</ScrollHeading>
      <h1 className="text-4xl font-bold">Where to look next</h1>
      <p className="rounded-xl bg-amber-soft p-4 text-amber-foreground">{PERMISSION_NOTE}</p>
      <section className="card-paper p-6">
        <h2 className="text-2xl font-bold">Related merit badge pamphlets</h2>
        <p className="mt-2">Look these up at the Scout Shop: {RELATED_PAMPHLETS.join(", ")}.</p>
      </section>
      <section className="card-paper p-6">
        <h2 className="text-2xl font-bold">Websites</h2>
        <ul className="mt-4 space-y-3">
          {RESOURCE_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-forest underline"
              >
                {link.title}
              </a>
              <p className="text-sm text-muted-foreground">{link.detail}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="card-paper p-6">
        <h2 className="text-2xl font-bold">Books named in the pamphlet</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5">
          {RESOURCE_BOOKS.map((book) => (
            <li key={book.citation}>{book.citation}</li>
          ))}
        </ul>
      </section>
      <p className="text-xs text-muted-foreground">Traces to pamphlet pp. 93–94.</p>
      <p>
        <Link to="/scout" className="font-semibold text-forest underline">
          Back to my modules
        </Link>
      </p>
    </main>
  );
}
