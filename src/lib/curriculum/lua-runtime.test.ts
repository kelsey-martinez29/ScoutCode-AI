/** @vitest-environment node */
import path from "node:path";
import { LuaFactory } from "wasmoon";
import { describe, expect, it } from "vitest";
import { LUA_BUGGY, LUA_STARTER } from "./starters";
import { LUA_PRELUDE } from "./lua-runtime";

async function runLua(code: string, answers: string[]) {
  const factory = new LuaFactory(path.join(process.cwd(), "public/lua/glue.wasm"));
  const lua = await factory.createEngine();
  const out: string[] = [];
  let index = 0;
  try {
    lua.global.set("__scout_input", () => Promise.resolve(answers[index++] ?? ""));
    lua.global.set("print", (...parts: unknown[]) => {
      out.push(parts.map((part) => (part == null ? "nil" : String(part))).join("\t"));
    });
    await lua.doString(LUA_PRELUDE);
    await lua.doString(code);
    return { ok: true as const, out };
  } catch (error) {
    return {
      ok: false as const,
      out,
      error: error instanceof Error ? error.message : String(error),
    };
  } finally {
    lua.global.close();
  }
}

describe("lua lab runtime", () => {
  it("runs the lantern starter for a low battery", async () => {
    const result = await runLua(LUA_STARTER, ["2", "10"]);
    expect(result.ok).toBe(true);
    expect(result.out.join("\n")).toContain("Battery is low");
  });

  it("shows the planted snack-count bugs before they are fixed", async () => {
    const result = await runLua(LUA_BUGGY, ["6", "6"]);
    expect(result.ok).toBe(false);
    expect(result.ok ? "" : result.error).toMatch(/compare/);
  });

  it("blocks file access from Scout Lua", async () => {
    const result = await runLua("print(io.open == nil)", []);
    expect(result.ok).toBe(true);
    expect(result.out).toEqual(["true"]);
  });
});
