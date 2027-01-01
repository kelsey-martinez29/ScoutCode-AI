/// <reference lib="webworker" />
import { prepareJavaScriptForAsyncInput } from "../lib/curriculum/javascript-input";

/**
 * Browser-only JavaScript runtime. Scout code runs inside this worker, not on
 * the page and not on the server. Stop terminates the worker, which also ends
 * an infinite loop.
 */

type InMessage =
  | { type: "run"; runId: number; code: string }
  | { type: "stdin"; runId: number; requestId: number; value: string };

const scope = self as unknown as DedicatedWorkerGlobalScope;

let activeRun = 0;
let requestSeq = 0;
let inputWait: { requestId: number; resolve: (value: string) => void } | null = null;

function formatValue(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "undefined") return "undefined";
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function installSandbox() {
  const blocked = () => {
    throw new Error("This lab cannot open network requests or load other scripts.");
  };
  try {
    Object.defineProperty(scope, "fetch", { value: blocked });
    Object.defineProperty(scope, "importScripts", { value: blocked });
    Object.defineProperty(scope, "XMLHttpRequest", { value: undefined });
    Object.defineProperty(scope, "WebSocket", { value: undefined });
  } catch {
    /* Some browsers freeze worker globals. The worker still cannot touch the page. */
  }
}

installSandbox();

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
  const send = (level: "stdout" | "stderr", parts: unknown[]) => {
    scope.postMessage({ type: level, text: parts.map(formatValue).join(" ") });
  };
  const labConsole = {
    log: (...parts: unknown[]) => send("stdout", parts),
    info: (...parts: unknown[]) => send("stdout", parts),
    warn: (...parts: unknown[]) => send("stderr", parts),
    error: (...parts: unknown[]) => send("stderr", parts),
  };
  const input = (prompt: unknown) => {
    const requestId = ++requestSeq;
    return new Promise<string>((resolve) => {
      inputWait = { requestId, resolve };
      scope.postMessage({
        type: "input",
        runId,
        requestId,
        prompt: prompt == null ? "" : String(prompt),
      });
    });
  };
  try {
    scope.postMessage({ type: "status", runId, status: "running" });
    const prepared = prepareJavaScriptForAsyncInput(code);
    const runner = new Function(
      "console",
      "input",
      "print",
      `"use strict";\nreturn (async () => {\n${prepared}\n})();`,
    ) as (
      labConsoleArg: typeof labConsole,
      inputFn: (prompt: unknown) => Promise<string>,
      printFn: (...parts: unknown[]) => void,
    ) => Promise<unknown>;
    await runner(labConsole, input, (...parts) => labConsole.log(...parts));
    if (activeRun === runId) scope.postMessage({ type: "done", runId });
  } catch (error) {
    if (activeRun !== runId) return;
    const message = error instanceof Error ? error.message : String(error);
    scope.postMessage({ type: "error", runId, message });
  }
}
