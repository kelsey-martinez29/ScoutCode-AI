import type { ReactNode } from "react";

export type OutputLine = { id: number; stream: "stdout" | "stderr" | "system"; text: string };

export function OutputPanel({
  label,
  lines,
  children,
}: {
  label: string;
  lines: OutputLine[];
  children?: ReactNode;
}) {
  return (
    <div className="border-t">
      <div className="flex items-center justify-between bg-muted px-4 py-2">
        <h3 className="text-sm font-bold">{label}</h3>
      </div>
      <div
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-label={label}
        className="max-h-64 min-h-28 overflow-auto bg-card px-4 py-3 font-mono text-sm leading-6"
      >
        {lines.length === 0 && <p className="text-muted-foreground">Output will show up here.</p>}
        {lines.map((line) => (
          <p
            key={line.id}
            className={
              line.stream === "stderr"
                ? "whitespace-pre-wrap text-destructive"
                : "whitespace-pre-wrap"
            }
          >
            {line.text}
          </p>
        ))}
        {children}
      </div>
    </div>
  );
}
