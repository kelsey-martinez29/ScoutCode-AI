import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Brand } from "@/components/Brand";
import { SiteFooter } from "@/components/SiteFooter";
import {
  Campfire,
  CanoePaddle,
  CompassRose,
  Lantern,
  PineTrees,
  RopeDivider,
  TopoBand,
} from "@/components/decor/Ornaments";
import { BookOpen, Code2, ShieldCheck, Users } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ScoutCode AI — Troop 99 Programming Merit Badge" },
      {
        name: "description",
        content:
          "Troop 99 Scouts learn, practice and track the Programming merit badge in short Tuesday sessions.",
      },
      { property: "og:title", content: "ScoutCode AI — Troop 99" },
      {
        property: "og:description",
        content:
          "Original lessons, guided workbook questions and a Code Lab for Troop 99's Programming merit badge.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  validateSearch: (s: Record<string, unknown>): { expired?: string } =>
    s["expired"] ? { expired: "1" } : {},
  component: Index,
});

function Index() {
  const { expired } = Route.useSearch();
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-brass/40 bg-card/90">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <Brand />
          <nav className="flex flex-wrap gap-2 text-sm font-semibold">
            <Link to="/auth" className="rounded-sm px-3 py-2 hover:bg-secondary">
              Scout sign in
            </Link>
            <Link to="/counselor-login" className="rounded-sm px-3 py-2 hover:bg-secondary">
              Counselor sign in
            </Link>
          </nav>
        </div>
      </header>
      <section className="relative overflow-hidden">
        <TopoBand className="pointer-events-none absolute inset-x-0 top-8 h-20 text-brass/50" />
        <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-10 sm:px-8 md:grid-cols-[1.3fr_1fr]">
          <div>
            {expired && (
              <p className="mb-6 rounded-sm border border-brass/40 bg-amber-soft px-4 py-3 text-amber-foreground">
                You were signed out to keep this shared laptop safe. Sign in again to keep going.
              </p>
            )}
            <p className="section-rule mb-5">Field notes</p>
            <div className="parchment-banner px-6 py-8 sm:px-8">
              <div className="mb-4 flex items-center gap-3 text-forest">
                <CompassRose className="size-10" />
                <CanoePaddle className="size-10" />
                <Campfire className="size-10" />
              </div>
              <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
                Learn to code, one Tuesday at a time.
              </h1>
              <p className="mt-5 max-w-xl text-xl text-muted-foreground">
                Short lessons, one question at a time, and a Code Lab for Python, JavaScript, and Lua.
                Your programs run in your own browser, and your work saves as you go.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild variant="rust" size="xl">
                  <Link to="/auth">I'm a Scout — sign in</Link>
                </Button>
                <Button asChild variant="outline" size="xl">
                  <Link to="/counselor-login">Counselor sign in</Link>
                </Button>
                <Button asChild variant="outline" size="xl">
                  <Link to="/counselor-signup">Counselor sign up</Link>
                </Button>
              </div>
            </div>
          </div>
          <ul className="grid gap-4 self-end">
            {[
              [BookOpen, "Six modules", "Matched to the merit badge requirements", PineTrees],
              [Code2, "Code Lab", "Python, JavaScript, and Lua programs that run in the browser", Campfire],
              [Users, "Counselor review", "Real sign-offs, never automatic", Lantern],
              [ShieldCheck, "Privacy first", "Scout initials only — no names", CompassRose],
            ].map(([Icon, t, d, Decor]) => {
              const I = Icon as typeof BookOpen;
              const D = Decor as typeof PineTrees;
              return (
                <li key={t as string} className="card-paper flex items-start gap-4 p-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-sm bg-forest text-forest-foreground">
                    <I className="size-6" aria-hidden />
                  </span>
                  <div className="flex-1">
                    <p className="font-display text-lg font-bold">{t as string}</p>
                    <p className="text-sm text-muted-foreground">{d as string}</p>
                  </div>
                  <D className="mt-1 size-8 text-brass" />
                </li>
              );
            })}
          </ul>
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-8 text-brass sm:px-8">
          <RopeDivider className="h-4 w-full" />
        </div>
      </section>
      <SiteFooter band />
    </div>
  );
}
