import { useRef, useState, type FormEvent } from "react";
import { Bug, Play, RotateCcw, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CodeEditor } from "@/components/lab/CodeEditor";
import { OutputPanel, type OutputLine } from "@/components/lab/OutputPanel";
import { LabChecklist } from "@/components/lab/LabChecklist";
import { pythonErrorLine } from "@/lib/curriculum/python-input";
import type { PythonLabMeta } from "@/lib/curriculum/starters";
import type { SaveState } from "@/hooks/use-autosave";
import type { ResponseStatus } from "@/lib/curriculum/modules";

type WorkerEvent =
  | { type: "status"; runId: number; status: "loading" | "running" }
  | { type: "stdout"; text: string }
  | { type: "stderr"; text: string }
  | { type: "input"; runId: number; requestId: number; prompt: string }
  | { type: "done"; runId: number }
  | { type: "error"; runId: number; message: string };

export function PythonLab({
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
}: {
  meta: PythonLabMeta;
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
      worker = new Worker(new URL("../../workers/python.worker.ts", import.meta.url), {
        type: "module",
      });
    } catch (error) {
      push(
        "stderr",
        error instanceof Error ? error.message : "Python could not start in this browser.",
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
        push(
          "system",
          "Loading Python in your browser. The first run downloads the runtime and can take a little while.",
        );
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
        const line = pythonErrorLine(message.message);
        push("stderr", line ? `Error on line ${line}\n${message.message}` : message.message);
      }
    };
    worker.onerror = () => {
      if (runRef.current !== runId) return;
      setRunning(false);
      push("stderr", "Python stopped because the runtime hit an unexpected error. Try Run again.");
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
                if (confirm("Replace your Python program with the packing-list starter?"))
                  onCode(meta.starter);
              }}
            >
              <RotateCcw /> Reset
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                if (
                  confirm(
                    "Load the dues tracker with two planted bugs? Your current program will be replaced in the editor.",
                  )
                ) {
                  onCode(meta.buggy);
                }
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
        <CodeEditor
          id="python-editor"
          label="Python code editor"
          value={code}
          onChange={onCode}
          minHeight={420}
        />
        <OutputPanel label="Python console" lines={lines}>
          {prompt && (
            <form onSubmit={submitInput} className="mt-3 flex flex-wrap items-end gap-2">
              <label className="min-w-48 flex-1 text-sm" htmlFor="python-stdin">
                {prompt.prompt || "Input"}
                <input
                  id="python-stdin"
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
        plan="Write what the program must do, then pseudocode for the input (a temperature or dues amounts), the decisions (if / elif / else), and the output (a packing list or a dues summary)."
        demonstrate="Run the program live for your counselor with at least two inputs that take different paths, such as a cold night and a warm night."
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
