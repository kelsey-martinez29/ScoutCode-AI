import { describe, expect, it } from "vitest";
import { JAVASCRIPT_BUGGY, JAVASCRIPT_STARTER } from "./starters";
import { prepareJavaScriptForAsyncInput } from "./javascript-input";

describe("javascript input rewrite", () => {
  it("awaits input calls and leaves strings and comments alone", () => {
    const transformed = prepareJavaScriptForAsyncInput(JAVASCRIPT_STARTER);
    expect(transformed).toContain('const raw = await input("How many miles is today\'s hike? ");');
    expect(
      prepareJavaScriptForAsyncInput('print("input(");\n// input("nope")\nconst v = input("yes");'),
    ).toContain('const v = await input("yes");');
    expect(prepareJavaScriptForAsyncInput('const v = await input("already");')).toContain(
      'const v = await input("already");',
    );
    expect(prepareJavaScriptForAsyncInput(JAVASCRIPT_BUGGY)).toContain("await input(");
  });
});
