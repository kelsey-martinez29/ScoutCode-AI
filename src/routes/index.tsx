import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Brand } from "@/components/Brand";
import { SiteFooter } from "@/components/SiteFooter";
import { ArtPicture } from "@/components/art/ArtPicture";
import { ScrollHeading } from "@/components/art/ScrollHeading";
import { BookOpen, Code2, ShieldCheck, Users } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ScoutCode AI — Programming Merit Badge trail" },
      {
        name: "description",
        content:
          "Scouts learn, practice and track the Programming merit badge with original lessons, a Code Lab, and counselor review.",
      },
      { property: "og:title", content: "ScoutCode AI — Programming Merit Badge trail" },
      {
        property: "og:description",
        content:
          "Original lessons, guided workbook questions and a Code Lab for the Programming merit badge.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [
      {
        rel: "preload",
        href: "/art/scoutmaster-compass-800.webp",
        as: "image",
        type: "image/webp",
      },
    ],
  }),
  validateSearch: (s: Record<string, unknown>): { expired?: string } =>
    s["expired"] ? { expired: "1" } : {},
  component: Index,
});

function Index() {
  const { expired } = Route.useSearch();
  return (
    <div className="home-map flex min-h-screen flex-col">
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
        <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-10 sm:px-8 md:grid-cols-[1.15fr_1fr]">
          <div>
            {expired && (
              <p className="mb-6 rounded-sm border border-brass/40 bg-amber-soft px-4 py-3 text-amber-foreground">
                You were signed out to keep this shared laptop safe. Sign in again to keep going.
              </p>
            )}
            <ScrollHeading className="mb-5">Field notes</ScrollHeading>
            <div className="parchment-banner px-6 py-8 sm:px-8">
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
          <div className="hero-scene self-end">
            <ArtPicture
              name="scoutmaster-compass"
              alt="A scoutmaster kneels with two teens, showing a brass compass and an antique map."
              fetchPriority="high"
              sizes="(max-width: 768px) 100vw, 520px"
              srcSetWebp="/art/scoutmaster-compass-800.webp 800w, /art/scoutmaster-compass.webp 1600w"
              srcSetFallback="/art/scoutmaster-compass-800.jpg 800w, /art/scoutmaster-compass.jpg 1600w"
              imgClassName="hero-scene-img"
            />
            <div className="hero-accents">
              <ArtPicture
                name="compass-brass"
                alt=""
                decorative
                imgClassName="hero-compass"
              />
              <ArtPicture
                name="rolled-map"
                alt=""
                decorative
                imgClassName="hero-rolled-map"
              />
            </div>
          </div>
        </div>
        <ul className="mx-auto grid max-w-6xl gap-4 px-4 pb-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          {[
            [BookOpen, "Six modules", "Matched to the merit badge requirements"],
            [Code2, "Code Lab", "Python, JavaScript, and Lua programs that run in the browser"],
            [Users, "Counselor review", "Real sign-offs, never automatic"],
            [ShieldCheck, "Privacy first", "Scout initials only — no names"],
          ].map(([Icon, t, d]) => {
            const I = Icon as typeof BookOpen;
            return (
              <li key={t as string} className="card-paper flex items-start gap-4 p-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-sm bg-forest text-forest-foreground">
                  <I className="size-6" aria-hidden />
                </span>
                <div className="flex-1">
                  <p className="font-display text-lg font-bold">{t as string}</p>
                  <p className="text-sm text-muted-foreground">{d as string}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
      <SiteFooter band />
    </div>
  );
}
