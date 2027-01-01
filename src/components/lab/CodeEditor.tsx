import { useRef } from "react";

export function CodeEditor({
  id,
  label,
  value,
  onChange,
  minHeight = 280,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  minHeight?: number;
}) {
  const gutterRef = useRef<HTMLPreElement>(null);
  const lineCount = Math.max(1, value.split("\n").length);
  const numbers = Array.from({ length: lineCount }, (_, index) => index + 1).join("\n");

  return (
    <div className="campfire-pane flex overflow-hidden border-t border-brass/30" style={{ minHeight }}>
      <pre
        ref={gutterRef}
        aria-hidden
        className="m-0 max-h-[520px] select-none overflow-hidden border-r border-brass/25 bg-[#1c1814] px-2 py-3 text-right font-mono text-xs leading-6 text-[#cbbba0]"
      >
        {numbers}
      </pre>
      <textarea
        id={id}
        aria-label={label}
        value={value}
        spellCheck={false}
        onScroll={(event) => {
          if (gutterRef.current) gutterRef.current.scrollTop = event.currentTarget.scrollTop;
        }}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          event.preventDefault();
          const target = event.currentTarget;
          const start = target.selectionStart;
          const end = target.selectionEnd;
          const next = `${target.value.slice(0, start)}  ${target.value.slice(end)}`;
          onChange(next);
          requestAnimationFrame(() => target.setSelectionRange(start + 2, start + 2));
        }}
        className="max-h-[520px] min-h-[240px] w-full resize-y bg-campfire p-3 font-mono text-[15px] leading-6 text-campfire-foreground caret-[#f3ead6] outline-none"
        style={{ minHeight }}
      />
    </div>
  );
}
