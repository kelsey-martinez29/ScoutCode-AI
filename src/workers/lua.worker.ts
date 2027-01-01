/// <reference lib="webworker" />
import { LuaFactory } from "wasmoon";
import { LUA_PRELUDE, LUA_WASM_PATH, luaErrorMessage } from "../lib/curriculum/lua-runtime";

/**
 * Browser-only Lua 5.4 runtime (wasmoon, pinned). The WASM file is served from
 * this site. Scout code never runs on the server. Stop terminates the worker.
 */

type InMessage =
  | { type: "run"; runId: number; code: string }
  | { type: "stdin"; runId: number; requestId: number; value: string };

type LuaEngine = {
  global: {
    set: (name: string, value: unknown) => void;
    close: () => void;
  };
  doString: (code: string) => Promise<unknown>;
};

const scope = self as unknown as DedicatedWorkerGlobalScope;

let factory: LuaFactory | null = null;
let activeRun = 0;
let requestSeq = 0;
let inputWait: { requestId: number; resolve: (value: string) => void } | null = null;

function wasmUrl(): string {
  return new URL(LUA_WASM_PATH, scope.location.origin).href;
}

async function getFactory(): Promise<LuaFactory> {
  if (factory) return factory;
  factory = new LuaFactory(wasmUrl());
  return factory;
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
  let engine: LuaEngine | null = null;
  try {
    scope.postMessage({ type: "status", runId, status: "loading" });
    const luaFactory = await getFactory();
    engine = (await luaFactory.createEngine()) as unknown as LuaEngine;
    if (activeRun !== runId) return;
    engine.global.set("__scout_input", (prompt: unknown) => {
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
    });
    engine.global.set("print", (...parts: unknown[]) => {
      const text = parts.map((part) => (part == null ? "nil" : String(part))).join("\t");
      scope.postMessage({ type: "stdout", text });
    });
    scope.postMessage({ type: "status", runId, status: "running" });
    await engine.doString(LUA_PRELUDE);
    if (activeRun !== runId) return;
    await engine.doString(code);
    if (activeRun === runId) scope.postMessage({ type: "done", runId });
  } catch (error) {
    if (activeRun !== runId) return;
    scope.postMessage({ type: "error", runId, message: luaErrorMessage(error) });
  } finally {
    try {
      engine?.global.close();
    } catch {
      /* Engine already closed. */
    }
  }
}
