import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { PYTHON_BUGGY, PYTHON_STARTER } from "./starters";
import { preparePythonForAsyncInput, pythonErrorLine } from "./python-input";

function compiles(source: string) {
  execFileSync(
    "python3",
    [
      "-c",
      "import ast,sys; compile(sys.stdin.read(), '<exec>', 'exec', flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)",
    ],
    { input: source },
  );
}

describe("async input transform", () => {
  it("awaits top-level input and leaves strings and comments alone", () => {
    const transformed = preparePythonForAsyncInput(PYTHON_STARTER);
    expect(transformed).toContain(
      'temperature = int((await __scout_input("What is the low temperature tonight (F)? ")))',
    );
    expect(transformed).toContain("async def __scout_main():");
    expect(transformed).not.toContain("await __scout_input(\n#");
    compiles(transformed);
  });

  it("makes a function async when it calls input, and awaits the call", () => {
    const transformed = preparePythonForAsyncInput(
      `def ask():\n    return input("Name? ")\nprint(ask())\n`,
    );
    expect(transformed).toContain("async def ask():");
    expect(transformed).toContain('return (await __scout_input("Name? "))');
    expect(transformed).toContain("print((await ask()))");
    compiles(transformed);
  });

  it("does not rewrite input hidden in a string or comment", () => {
    const transformed = preparePythonForAsyncInput(
      `print("input(")\n# input("nope")\nvalue = input("yes")\n`,
    );
    expect(transformed).toContain('print("input(")');
    expect(transformed).toContain('# input("nope")');
    expect(transformed).toContain('(await __scout_input("yes"))');
    compiles(transformed);
  });

  it("transforms input inside an f-string expression", () => {
    const transformed = preparePythonForAsyncInput(`print(f"Hello {input('name')}")\n`);
    expect(transformed).toContain("(await __scout_input('name'))");
    compiles(transformed);
  });

  it("compiles the dues challenge", () => {
    compiles(preparePythonForAsyncInput(PYTHON_BUGGY));
  });

  it("maps a traceback line back to the Scout's editor", () => {
    const message =
      'File "<exec>", line 2, in __scout_main\nFile "<exec>", line 4, in __scout_main';
    expect(pythonErrorLine(message)).toBe(3);
  });
});
