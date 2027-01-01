import { useRef, useState, type FormEvent } from "react";
import { Play, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OutputPanel, type OutputLine } from "@/components/lab/OutputPanel";
import type { LessonExample } from "@/lib/curriculum/modules";

type WorkerEvent =
  | { type: "status"; runId: number; status: "loading" | "running" }
  | { type: "stdout"; text: string }
  | { type: "stderr"; text: string }
  | { type: "input"; runId: number; requestId: number; prompt: string }
  | { type: "done"; runId: number }
  | { type: "error"; runId: number; message: string };

function createWorker(language: LessonExample["language"]): Worker {
  if (language === "python") {
    return new Worker(new URL("../../workers/python.worker.ts", import.meta.url), {
      type: "module",
    });
  }
  if (language === "javascript") {
    return new Worker(new URL("../../workers/javascript.worker.ts", import.meta.url), {
      type: "module",
    });
  }
  return new Worker(new URL("../../workers/lua.worker.ts", import.meta.url), { type: "module" });
}

export function TryIt({ example }: { example: LessonExample }) {
  const workerRef = useRef<Worker | null>(null);
  const runRef = useRef(0);
  const lineRef = useRef(0);
  const [code, setCode] = useState(example.code);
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
    const worker = createWorker(example.language);
    workerRef.current = worker;
    setRunning(true);
    worker.onmessage = (event: MessageEvent<WorkerEvent>) => {
      const message = event.data;
      if (!message) return;
      if (message.type === "stdout") push("stdout", message.text);
      if (message.type === "stderr") push("stderr", message.text);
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
      push("stderr", "The example could not run. Try again.");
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
    <div className="mt-6 overflow-hidden rounded-sm border border-brass/40">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-forest px-4 py-2 text-forest-foreground">
        <p className="font-display font-bold">{example.title}</p>
        <div className="flex gap-2">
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
      <textarea
        aria-label={`${example.language} try-it editor`}
        value={code}
        spellCheck={false}
        onChange={(event) => setCode(event.target.value)}
        className="campfire-pane min-h-36 w-full resize-y p-3 font-mono text-sm leading-6 outline-none"
      />
      <OutputPanel label={`${example.language} try-it console`} lines={lines}>
        {prompt && (
          <form onSubmit={submitInput} className="mt-3 flex flex-wrap items-end gap-2">
            <label className="min-w-48 flex-1 text-sm">
              {prompt.prompt || "Input"}
              <input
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
    </div>
  );
}
