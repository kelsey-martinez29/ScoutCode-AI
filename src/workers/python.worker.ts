/// <reference lib="webworker" />
import { preparePythonForAsyncInput } from "../lib/curriculum/python-input";

/**
 * Browser-only Python runtime. Pyodide is loaded from a pinned CDN inside this worker
 * and is never imported by server code or bundled into the Cloudflare Worker script.
 */

const PYODIDE_INDEX = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";

type InMessage =
  | { type: "run"; runId: number; code: string }
  | { type: "stdin"; runId: number; requestId: number; value: string };

type PyodideRuntime = {
  globals: { set: (name: string, value: unknown) => void };
  runPythonAsync: (code: string) => Promise<unknown>;
};

type LoadPyodide = (options: {
  indexURL: string;
  stdout?: (text: string) => void;
  stderr?: (text: string) => void;
}) => Promise<PyodideRuntime>;

const scope = self as unknown as DedicatedWorkerGlobalScope;

let runtime: PyodideRuntime | null = null;
let activeRun = 0;
let requestSeq = 0;
let inputWait: { requestId: number; resolve: (value: string) => void } | null = null;

async function getRuntime(): Promise<PyodideRuntime> {
  if (runtime) return runtime;
  const imported = (await import(/* @vite-ignore */ `${PYODIDE_INDEX}pyodide.mjs`)) as {
    loadPyodide: LoadPyodide;
  };
  const pyodide = await imported.loadPyodide({
    indexURL: PYODIDE_INDEX,
    stdout: (text) => scope.postMessage({ type: "stdout", text: String(text) }),
    stderr: (text) => scope.postMessage({ type: "stderr", text: String(text) }),
  });
  pyodide.globals.set("__scout_input", (prompt: unknown) => {
    const requestId = ++requestSeq;
    const runId = activeRun;
    return new Promise<string>((resolve) => {
      inputWait = { requestId, resolve };
      scope.postMessage({
        type: "input",
        runId,
        requestId,
        prompt: prompt == null ? "" : String(prompt),
      });
    });
  });
  runtime = pyodide;
  return pyodide;
}

scope.onmessage = (event: MessageEvent<InMessage>) => {
  const message = event.data;
  if (!message || typeof message !== "object") return;
  if (message.type === "stdin") {
    if (message.runId === activeRun && inputWait && inputWait.requestId === message.requestId) {
      const resolve = inputWait.resolve;
      inputWait = null;
      resolve(message.value);
    }
    return;
  }
  if (message.type === "run") void runProgram(message.runId, message.code);
};

async function runProgram(runId: number, code: string) {
  activeRun = runId;
  if (inputWait) {
    const resolve = inputWait.resolve;
    inputWait = null;
    resolve("");
  }
  try {
    scope.postMessage({ type: "status", runId, status: "loading" });
    const pyodide = await getRuntime();
    if (activeRun !== runId) return;
    scope.postMessage({ type: "status", runId, status: "running" });
    const program = preparePythonForAsyncInput(code);
    await pyodide.runPythonAsync(program);
    if (activeRun === runId) scope.postMessage({ type: "done", runId });
  } catch (error) {
    if (activeRun !== runId) return;
    const message = error instanceof Error ? error.message : String(error);
    scope.postMessage({ type: "error", runId, message });
  }
}
