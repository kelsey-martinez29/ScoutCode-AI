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
    <div className="border-t border-brass/30">
      <div className="flex items-center justify-between bg-[#1c1814] px-4 py-2 text-[#f3ead6]">
        <h3 className="text-sm font-bold">{label}</h3>
      </div>
      <div
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-label={label}
        className="campfire-pane max-h-64 min-h-28 overflow-auto px-4 py-3 font-mono text-sm leading-6"
      >
        {lines.length === 0 && <p className="text-[#cbbba0]">Output will show up here.</p>}
        {lines.map((line) => (
          <p
            key={line.id}
            className={
              line.stream === "stderr"
                ? "whitespace-pre-wrap text-[#f0b4a4]"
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
