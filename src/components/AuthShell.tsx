import type { ReactNode } from "react";
import { Brand, Disclaimer } from "./Brand";
import { ArtPicture } from "@/components/art/ArtPicture";

export function AuthShell({
  title,
  subtitle,
  children,
  scene = "counselor",
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  scene?: "scout" | "counselor";
}) {
  return (
    <div className="auth-map grid min-h-screen md:grid-cols-[1fr_1.2fr]">
      <aside className="relative overflow-hidden bg-hero flex flex-col justify-between gap-8 p-6 text-primary-foreground md:p-10">
        <div className="auth-map-wash pointer-events-none absolute inset-0" aria-hidden />
        <Brand />
        <div className="relative">
          {scene === "scout" ? (
            <ArtPicture
              name="scoutmaster-hiker"
              alt=""
              decorative
              imgClassName="auth-hiker"
            />
          ) : (
            <div className="auth-counselor-tools" aria-hidden>
              <ArtPicture name="compass-brass" alt="" decorative imgClassName="auth-tool-compass" />
              <ArtPicture name="spyglass" alt="" decorative imgClassName="auth-tool-spyglass" />
              <ArtPicture name="rolled-map" alt="" decorative imgClassName="auth-tool-map" />
              <ArtPicture name="lantern" alt="" decorative imgClassName="auth-tool-lantern" />
            </div>
          )}
          <h1 className="relative text-3xl font-bold md:text-4xl">{title}</h1>
          <p className="relative mt-3 text-lg opacity-90">{subtitle}</p>
        </div>
        <p className="relative text-sm opacity-80">
          Counselors can create their own accounts. Scout accounts are created by their counselor.
        </p>
      </aside>
      <main className="flex flex-col items-center justify-center gap-8 p-6 md:p-10">
        <div className="card-paper w-full max-w-md p-6 md:p-8">{children}</div>
        <div className="max-w-md">
          <Disclaimer />
        </div>
      </main>
    </div>
  );
}
