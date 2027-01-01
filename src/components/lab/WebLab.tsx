import { useEffect, useRef, useState } from "react";
import { Bug, Play, RotateCcw, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CodeEditor } from "@/components/lab/CodeEditor";
import { OutputPanel, type OutputLine } from "@/components/lab/OutputPanel";
import { LabChecklist } from "@/components/lab/LabChecklist";
import { buildWebSrcdoc, PREVIEW_MESSAGE_SOURCE } from "@/lib/curriculum/web-preview";
import type { WebFiles, WebLabMeta } from "@/lib/curriculum/starters";
import type { SaveState } from "@/hooks/use-autosave";
import type { ResponseStatus } from "@/lib/curriculum/modules";

export function WebLab({
  meta,
  files,
  onFiles,
  legacyNote,
  notes,
  onNotes,
  notesState,
  explain,
  explainStatus,
  explainNote,
  onExplain,
  onSubmitExplain,
  explainState,
  explainPrompt,
  showExplain = true,
}: {
  meta: WebLabMeta;
  files: WebFiles;
  onFiles: (files: WebFiles) => void;
  legacyNote: string | null;
  notes: string;
  onNotes: (notes: string) => void;
  notesState: SaveState;
  explain: string;
  explainStatus: ResponseStatus;
  explainNote: string | null;
  onExplain: (value: string) => void;
  onSubmitExplain: () => void;
  explainState: SaveState;
  explainPrompt: string;
  showExplain?: boolean;
}) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const lineRef = useRef(0);
  const [srcdoc, setSrcdoc] = useState("");
  const [frameKey, setFrameKey] = useState(0);
  const [running, setRunning] = useState(false);
  const [lines, setLines] = useState<OutputLine[]>([]);

  function push(stream: OutputLine["stream"], text: string) {
    lineRef.current += 1;
    const id = lineRef.current;
    setLines((current) => [...current, { id, stream, text }]);
  }

  const pushRef = useRef(push);
  pushRef.current = push;

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.source !== frameRef.current?.contentWindow) return;
      const data: unknown = event.data;
      if (!data || typeof data !== "object") return;
      const record = data as Record<string, unknown>;
      if (record["source"] !== PREVIEW_MESSAGE_SOURCE) return;
      const levelValue = record["level"];
      const level = levelValue === "error" || levelValue === "warn" ? "stderr" : "stdout";
      pushRef.current(level, String(record["message"] ?? ""));
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  function run() {
    setLines([]);
    setFrameKey((key) => key + 1);
    setSrcdoc(buildWebSrcdoc(files));
    setRunning(true);
    push("system", "Preview updated. Use the page inside the frame, then watch this console.");
  }

  function stop() {
    setFrameKey((key) => key + 1);
    setSrcdoc("");
    setRunning(false);
    push("system", "Preview stopped.");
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
                if (confirm("Replace the page with the temperature starter?"))
                  onFiles(meta.starter);
              }}
            >
              <RotateCcw /> Reset
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                if (confirm("Load the traffic-light page with two planted bugs?"))
                  onFiles(meta.buggy);
              }}
            >
              <Bug /> Load buggy version
            </Button>
            <Button size="sm" onClick={run}>
              <Play /> Run
            </Button>
            <Button size="sm" variant="destructive" onClick={stop} disabled={!running}>
              <Square /> Stop
            </Button>
          </div>
        </div>
        {legacyNote && (
          <p className="border-b bg-amber-soft px-4 py-3 text-sm text-amber-foreground">
            {legacyNote}
          </p>
        )}
        <Tabs defaultValue="html">
          <TabsList className="m-3">
            <TabsTrigger value="html">HTML</TabsTrigger>
            <TabsTrigger value="css">CSS</TabsTrigger>
            <TabsTrigger value="js">JavaScript</TabsTrigger>
          </TabsList>
          <TabsContent value="html">
            <CodeEditor
              id="html-editor"
              label="HTML editor"
              value={files.html}
              onChange={(html) => onFiles({ ...files, html })}
              minHeight={220}
            />
          </TabsContent>
          <TabsContent value="css">
            <CodeEditor
              id="css-editor"
              label="CSS editor"
              value={files.css}
              onChange={(css) => onFiles({ ...files, css })}
              minHeight={220}
            />
          </TabsContent>
          <TabsContent value="js">
            <CodeEditor
              id="js-editor"
              label="JavaScript editor"
              value={files.js}
              onChange={(js) => onFiles({ ...files, js })}
              minHeight={220}
            />
          </TabsContent>
        </Tabs>
        <div className="border-t">
          <h3 className="bg-forest px-4 py-2 text-sm font-bold text-forest-foreground">Preview</h3>
          <iframe
            key={frameKey}
            ref={frameRef}
            title="Web program preview"
            sandbox="allow-scripts"
            srcDoc={srcdoc}
            className="h-72 w-full bg-white"
          />
        </div>
        <OutputPanel label="Page console" lines={lines} />
      </section>
      <LabChecklist
        plan="Write the page's job, then pseudocode: the input is a form control, the decision is if / else, and the output is text on the page."
        demonstrate="Run the page for your counselor with at least two inputs that take different paths, such as a cold temperature and a hot one."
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
        showExplain={showExplain}
      />
    </div>
  );
}
