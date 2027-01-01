import { describe, expect, it } from "vitest";
import { prepareJavaScriptForAsyncInput } from "./javascript-input";
import { JAVASCRIPT_STARTER } from "./starters";

async function runJs(code: string, answers: string[]) {
  const out: string[] = [];
  let index = 0;
  const input = async () => answers[index++] ?? "";
  const print = (...parts: unknown[]) => {
    out.push(parts.map(String).join(" "));
  };
  const prepared = prepareJavaScriptForAsyncInput(code);
  const runner = new Function(
    "input",
    "print",
    `"use strict"; return (async () => {\n${prepared}\n})();`,
  ) as (
    inputFn: (prompt?: string) => Promise<string>,
    printFn: (...parts: unknown[]) => void,
  ) => Promise<unknown>;
  await runner(input, print);
  return out;
}

describe("javascript starter", () => {
  it("chooses a snack plan from the hike length", async () => {
    expect((await runJs(JAVASCRIPT_STARTER, ["1"])).join("\n")).toContain("Short hike");
    expect((await runJs(JAVASCRIPT_STARTER, ["6"])).join("\n")).toContain("Long hike");
    expect((await runJs(JAVASCRIPT_STARTER, [""])).join("\n")).toContain("number of miles");
  });
});
