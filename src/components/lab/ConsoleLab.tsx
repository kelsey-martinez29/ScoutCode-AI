import { useRef, useState, type FormEvent } from "react";
import { Bug, Play, RotateCcw, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CodeEditor } from "@/components/lab/CodeEditor";
import { OutputPanel, type OutputLine } from "@/components/lab/OutputPanel";
import { LabChecklist } from "@/components/lab/LabChecklist";
import type { ConsoleLabMeta } from "@/lib/curriculum/starters";
import type { SaveState } from "@/hooks/use-autosave";
import type { ResponseStatus } from "@/lib/curriculum/modules";

type WorkerEvent =
  | { type: "status"; runId: number; status: "loading" | "running" }
  | { type: "stdout"; text: string }
  | { type: "stderr"; text: string }
  | { type: "input"; runId: number; requestId: number; prompt: string }
  | { type: "done"; runId: number }
  | { type: "error"; runId: number; message: string };

export function ConsoleLab({
  meta,
  code,
  notes,
  onCode,
  onNotes,
  notesState,
  explain,
  explainStatus,
  explainNote,
  onExplain,
  onSubmitExplain,
  explainState,
  explainPrompt,
  createWorker,
  editorId,
  resetConfirm,
  buggyConfirm,
  loadingMessage,
  plan,
  demonstrate,
  banner,
}: {
  meta: ConsoleLabMeta;
  code: string;
  notes: string;
  onCode: (code: string) => void;
  onNotes: (notes: string) => void;
  notesState: SaveState;
  explain: string;
  explainStatus: ResponseStatus;
  explainNote: string | null;
  onExplain: (value: string) => void;
  onSubmitExplain: () => void;
  explainState: SaveState;
  explainPrompt: string;
  createWorker: () => Worker;
  editorId: string;
  resetConfirm: string;
  buggyConfirm: string;
  loadingMessage: string;
  plan: string;
  demonstrate: string;
  banner?: string | null;
}) {
  const workerRef = useRef<Worker | null>(null);
  const runRef = useRef(0);
  const lineRef = useRef(0);
  const [running, setRunning] = useState(false);
  const [lines, setLines] = useState<OutputLine[]>([]);
  const [prompt, setPrompt] = useState<{ requestId: number; prompt: string } | null>(null);
  const [typed, setTyped] = useState("");

  function push(stream: OutputLine["stream"], text: string) {
    lineRef.current += 1;
    const id = lineRef.current;
    setLines((current) => [...current, { id, stream, text }]);
  }

  function terminate(announce: boolean) {
    workerRef.current?.terminate();
    workerRef.current = null;
    setPrompt(null);
    setRunning(false);
    if (announce) push("system", "Program stopped (possible infinite loop).");
  }

  function run() {
    terminate(false);
    setLines([]);
    setTyped("");
    setPrompt(null);
    const runId = runRef.current + 1;
    runRef.current = runId;
    let worker: Worker;
    try {
      worker = createWorker();
    } catch (error) {
      push(
        "stderr",
        error instanceof Error
          ? error.message
          : `${meta.language} could not start in this browser.`,
      );
      return;
    }
    workerRef.current = worker;
    setRunning(true);
    worker.onmessage = (event: MessageEvent<WorkerEvent>) => {
      const message = event.data;
      if (!message) return;
      if (message.type === "stdout") push("stdout", message.text);
      if (message.type === "stderr") push("stderr", message.text);
      if (message.type === "status" && message.runId === runId && message.status === "loading") {
        push("system", loadingMessage);
      }
      if (message.type === "input" && message.runId === runId) {
        setPrompt({ requestId: message.requestId, prompt: message.prompt });
      }
      if (message.type === "done" && message.runId === runId) {
        setRunning(false);
        setPrompt(null);
        push("system", "Program finished.");
      }
      if (message.type === "error" && message.runId === runId) {
        setRunning(false);
        setPrompt(null);
        push("stderr", message.message);
      }
    };
    worker.onerror = () => {
      if (runRef.current !== runId) return;
      setRunning(false);
      push(
        "stderr",
        `${meta.language} stopped because the runtime hit an unexpected error. Try Run again.`,
      );
    };
    worker.postMessage({ type: "run", runId, code });
  }

  function submitInput(event: FormEvent) {
    event.preventDefault();
    const pending = prompt;
    const worker = workerRef.current;
    if (!pending || !worker) return;
    worker.postMessage({
      type: "stdin",
      runId: runRef.current,
      requestId: pending.requestId,
      value: typed,
    });
    push("stdout", `${pending.prompt}${typed}`);
    setTyped("");
    setPrompt(null);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <section className="card-paper overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-primary px-5 py-3 text-primary-foreground">
          <div>
            <p className="font-display font-bold">{meta.title}</p>
            <p className="text-xs opacity-80">
              {meta.language} · {meta.industry}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="hero"
              size="sm"
              onClick={() => {
                if (confirm(resetConfirm)) onCode(meta.starter);
              }}
            >
              <RotateCcw /> Reset
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                if (confirm(buggyConfirm)) onCode(meta.buggy);
              }}
            >
              <Bug /> Load buggy version
            </Button>
            <Button size="sm" onClick={run} disabled={running}>
              <Play /> Run
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => terminate(true)}
              disabled={!running}
            >
              <Square /> Stop
            </Button>
          </div>
        </div>
        {banner && (
          <p className="border-b bg-amber-soft px-4 py-3 text-sm text-amber-foreground">{banner}</p>
        )}
        <CodeEditor
          id={editorId}
          label={`${meta.language} code editor`}
          value={code}
          onChange={onCode}
          minHeight={420}
        />
        <OutputPanel label={`${meta.language} console`} lines={lines}>
          {prompt && (
            <form onSubmit={submitInput} className="mt-3 flex flex-wrap items-end gap-2">
              <label className="min-w-48 flex-1 text-sm" htmlFor={`${editorId}-stdin`}>
                {prompt.prompt || "Input"}
                <input
                  id={`${editorId}-stdin`}
                  autoFocus
                  value={typed}
                  onChange={(event) => setTyped(event.target.value)}
                  className="mt-1 w-full rounded-sm border border-brass/40 bg-[#1c1814] px-2 py-1 font-mono text-[#f3ead6]"
                />
              </label>
              <Button type="submit" size="sm">
                Enter
              </Button>
            </form>
          )}
        </OutputPanel>
      </section>
      <LabChecklist
        plan={plan}
        demonstrate={demonstrate}
        samples={meta.samples}
        notes={notes}
        onNotes={onNotes}
        notesState={notesState}
        explainPrompt={explainPrompt}
        explain={explain}
        explainStatus={explainStatus}
        explainNote={explainNote}
        onExplain={onExplain}
        onSubmitExplain={onSubmitExplain}
        explainState={explainState}
      />
    </div>
  );
}
