import type { ReactNode } from "react";
import { Brand, Disclaimer } from "./Brand";
import { CompassRose, Lantern, PineTrees, TopoBand } from "@/components/decor/Ornaments";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-screen md:grid-cols-[1fr_1.2fr]">
      <aside className="relative overflow-hidden bg-hero flex flex-col justify-between gap-8 p-6 text-primary-foreground md:p-10">
        <TopoBand className="pointer-events-none absolute inset-x-0 bottom-0 h-24 text-brass/40" />
        <Brand />
        <div className="relative">
          <div className="mb-5 flex items-center gap-3 text-brass">
            <CompassRose className="size-10" />
            <PineTrees className="size-10" />
            <Lantern className="size-10" />
          </div>
          <h1 className="text-3xl font-bold md:text-4xl">{title}</h1>
          <p className="mt-3 text-lg opacity-90">{subtitle}</p>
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
