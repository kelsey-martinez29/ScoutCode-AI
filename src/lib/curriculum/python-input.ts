/**
 * Rewrites Scout Python so input() can wait for a line typed in the page console.
 * Pyodide then runs the program with top-level await. This avoids SharedArrayBuffer
 * and does not need cross-origin isolation headers.
 *
 * The user's first line becomes line 2 of the wrapped program (see PYTHON_USER_LINE_OFFSET).
 */

export const PYTHON_USER_LINE_OFFSET = 1;

const PLACEHOLDER = (id: number) => `\u0000${id}\u0000`;

export function preparePythonForAsyncInput(source: string): string {
  const normalized = source.replace(/\r\n/g, "\n");
  const masked = maskStringsAndComments(normalized);
  const rewritten = rewriteInputAndAsync(masked.text);
  const restored = unmask(rewritten, masked.parts);
  return wrapAsyncMain(restored);
}

export function pythonErrorLine(message: string): number | undefined {
  const matches = [...message.matchAll(/File "<(?:exec|string)>", line (\d+)/g)];
  const last = matches.at(-1);
  if (!last?.[1]) return undefined;
  const adjusted = Number(last[1]) - PYTHON_USER_LINE_OFFSET;
  return adjusted > 0 ? adjusted : undefined;
}

function wrapAsyncMain(code: string): string {
  const body = code.replace(/\s+$/, "");
  const indented = body.length
    ? body
        .split("\n")
        .map((line) => (line.length ? `    ${line}` : ""))
        .join("\n")
    : "    pass";
  return `async def __scout_main():\n${indented}\nawait __scout_main()\n`;
}

function unmask(text: string, parts: string[]): string {
  let out = "";
  for (let i = 0; i < text.length; i++) {
    if (text[i] !== "\u0000") {
      out += text[i];
      continue;
    }
    const end = text.indexOf("\u0000", i + 1);
    const id = Number(text.slice(i + 1, end));
    out += parts[id] ?? "";
    i = end;
  }
  return out;
}

function maskStringsAndComments(src: string): { text: string; parts: string[] } {
  const parts: string[] = [];
  const hole = (raw: string) => {
    const id = parts.length;
    parts.push(raw);
    return PLACEHOLDER(id);
  };

  const scanString = (from: number): { end: number; masked: string } | null => {
    const started = stringStart(src, from);
    if (!started) return null;
    const { quoteIndex, quote, raw, isF, literalFrom } = started;
    let i = quoteIndex + quote.length;
    let chunk = src.slice(literalFrom, i);
    let masked = "";

    const flush = () => {
      if (chunk) masked += hole(chunk);
      chunk = "";
    };

    while (i < src.length) {
      if (!raw && src[i] === "\\") {
        chunk += src.slice(i, i + 2);
        i += 2;
        continue;
      }
      if (src.startsWith(quote, i)) {
        chunk += quote;
        i += quote.length;
        flush();
        return { end: i, masked };
      }
      if (isF && src[i] === "{") {
        if (src[i + 1] === "{") {
          chunk += "{{";
          i += 2;
          continue;
        }
        flush();
        masked += "{";
        i += 1;
        const expr = scanCode(i, "}");
        masked += expr.masked;
        i = expr.end;
        if (src[i] === "}") {
          masked += "}";
          i += 1;
        }
        continue;
      }
      if (isF && src[i] === "}" && src[i + 1] === "}") {
        chunk += "}}";
        i += 2;
        continue;
      }
      chunk += src[i];
      i += 1;
    }
    flush();
    return { end: src.length, masked };
  };

  const scanCode = (start: number, closer: "}" | null): { end: number; masked: string } => {
    let masked = "";
    let i = start;
    let depth = 0;
    while (i < src.length) {
      const comment = src[i] === "#" ? commentEnd(src, i) : null;
      if (comment !== null) {
        masked += hole(src.slice(i, comment));
        i = comment;
        continue;
      }
      const str = scanString(i);
      if (str) {
        masked += str.masked;
        i = str.end;
        continue;
      }
      const c = src[i]!;
      if (c === "{") {
        depth += 1;
        masked += c;
        i += 1;
        continue;
      }
      if (c === "}") {
        if (closer === "}" && depth === 0) return { end: i, masked };
        depth = Math.max(0, depth - 1);
        masked += c;
        i += 1;
        continue;
      }
      masked += c;
      i += 1;
    }
    return { end: i, masked };
  };

  return { text: scanCode(0, null).masked, parts };
}

function commentEnd(src: string, i: number): number {
  const nl = src.indexOf("\n", i);
  return nl === -1 ? src.length : nl;
}

function stringStart(
  src: string,
  i: number,
): { quoteIndex: number; quote: string; raw: boolean; isF: boolean; literalFrom: number } | null {
  if (i > 0 && /[A-Za-z0-9_]/.test(src[i - 1]!)) return null;
  const rest = src.slice(i);
  const match = /^([rRuUbBfF]{0,2})('''|"""|'|")/.exec(rest);
  if (!match) return null;
  const prefix = match[1] ?? "";
  if (!validPrefix(prefix)) return null;
  const quote = match[2]!;
  return {
    literalFrom: i,
    quoteIndex: i + prefix.length,
    quote,
    raw: /r/i.test(prefix),
    isF: /f/i.test(prefix),
  };
}

function validPrefix(prefix: string): boolean {
  if (prefix.length > 2) return false;
  const lower = prefix.toLowerCase();
  const chars = [...lower];
  if (new Set(chars).size !== chars.length) return false;
  if (chars.some((c) => !"rubf".includes(c))) return false;
  if (lower.includes("u") && lower.length > 1) return false;
  if (lower.includes("b") && lower.includes("f")) return false;
  return true;
}

type Func = {
  name: string;
  headerLine: number;
  indent: number;
  bodyStart: number;
  bodyEnd: number;
};

function rewriteInputAndAsync(masked: string): string {
  const lines = masked.split("\n");
  const funcs = findFunctions(lines);
  const needs = markAsync(lines, funcs);
  for (const idx of needs) {
    const func = funcs[idx];
    if (!func) continue;
    const line = lines[func.headerLine] ?? "";
    if (!/^[ \t]*async[ \t]+def\b/.test(line)) {
      lines[func.headerLine] = line.replace(/\bdef\b/, "async def");
    }
  }
  const names = [...needs].map((idx) => funcs[idx]?.name).filter((name): name is string => !!name);
  return rewriteCalls(lines.join("\n"), [...new Set(names)]);
}

function findFunctions(lines: string[]): Func[] {
  const funcs: Func[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? "";
    const match = /^([ \t]*)(?:async[ \t]+)?def[ \t]+([A-Za-z_][A-Za-z0-9_]*)/.exec(line);
    if (!match) continue;
    const indent = (match[1] ?? "").replace(/\t/g, "    ").length;
    let end = lines.length;
    for (let j = i + 1; j < lines.length; j++) {
      const ind = leadingIndent(lines[j] ?? "");
      if (ind === null) continue;
      if (ind <= indent) {
        end = j;
        break;
      }
    }
    funcs.push({ name: match[2]!, headerLine: i, indent, bodyStart: i + 1, bodyEnd: end });
  }
  return funcs;
}

function isOnlyPlaceholders(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  let i = 0;
  while (i < trimmed.length) {
    if (trimmed[i] !== "\u0000") return false;
    const end = trimmed.indexOf("\u0000", i + 1);
    if (end < 0 || !/^\d+$/.test(trimmed.slice(i + 1, end))) return false;
    i = end + 1;
  }
  return true;
}

function leadingIndent(line: string): number | null {
  if (line.trim() === "" || isOnlyPlaceholders(line)) return null;
  const ws = /^[ \t]*/.exec(line)?.[0] ?? "";
  return ws.replace(/\t/g, "    ").length;
}

function markAsync(lines: string[], funcs: Func[]): Set<number> {
  const needs = new Set<number>();
  let changed = true;
  while (changed) {
    changed = false;
    funcs.forEach((func, idx) => {
      if (needs.has(idx)) return;
      const text = ownBody(lines, func, funcs);
      const callsInput = hasCall(text, "input");
      const callsAsync = [...needs].some((other) => {
        const name = funcs[other]?.name;
        return !!name && hasCall(text, name);
      });
      if (callsInput || callsAsync) {
        needs.add(idx);
        changed = true;
      }
    });
  }
  return needs;
}

function ownBody(lines: string[], func: Func, funcs: Func[]): string {
  const nested = funcs.filter(
    (other) =>
      other.headerLine >= func.bodyStart &&
      other.headerLine < func.bodyEnd &&
      other.indent > func.indent,
  );
  const chunks: string[] = [];
  for (let i = func.bodyStart; i < func.bodyEnd; i++) {
    if (nested.some((other) => i >= other.headerLine && i < other.bodyEnd)) continue;
    chunks.push(lines[i] ?? "");
  }
  return chunks.join("\n");
}

function hasCall(text: string, name: string): boolean {
  const re = new RegExp(`(^|[^A-Za-z0-9_])${name}[ \\t]*\\(`, "g");
  let match: RegExpExecArray | null;
  while ((match = re.exec(text))) {
    const nameStart = match.index + (match[1]?.length ?? 0);
    const before = text.slice(Math.max(0, nameStart - 24), nameStart);
    if (/(?:async[ \t]+)?def[ \t]+$/.test(before)) continue;
    if (name === "input" && text[nameStart - 1] === ".") continue;
    return true;
  }
  return false;
}

type FoundCall = { name: string; start: number; paren: number; close: number; span: number };

function rewriteCalls(text: string, asyncNames: string[]): string {
  const targets = ["input", ...asyncNames.filter((name) => name !== "input")];
  let current = text;
  for (let guard = 0; guard < 5000; guard++) {
    const found = findInnermost(current, targets);
    if (!found) return current;
    const called = found.name === "input" ? "__scout_input" : found.name;
    const args = current.slice(found.paren + 1, found.close);
    const replacement = `(await ${called}(${args}))`;
    current = current.slice(0, found.start) + replacement + current.slice(found.close + 1);
  }
  return current;
}

function findInnermost(text: string, names: string[]): FoundCall | null {
  let best: FoundCall | null = null;
  for (const name of names) {
    const re = new RegExp(`(^|[^A-Za-z0-9_])(${name})[ \\t\\n]*\\(`, "g");
    let match: RegExpExecArray | null;
    while ((match = re.exec(text))) {
      const boundary = match[1] ?? "";
      const nameStart = match.index + boundary.length;
      const before = text.slice(Math.max(0, nameStart - 30), nameStart);
      if (/(?:async[ \t]+)?def[ \t]+$/.test(before)) continue;
      if (/await[ \t]*$/.test(before)) continue;
      if (name === "input" && text[nameStart - 1] === ".") continue;
      const paren = match.index + match[0].length - 1;
      const chainStart = name === "input" ? nameStart : dottedStart(text, nameStart);
      if (
        chainStart !== nameStart &&
        /await[ \t]*$/.test(text.slice(Math.max(0, chainStart - 30), chainStart))
      ) {
        continue;
      }
      const close = matchingParen(text, paren);
      if (close < 0) continue;
      const span = close - chainStart;
      if (!best || span < best.span) {
        best = { name, start: chainStart, paren, close, span };
      }
    }
  }
  return best;
}

function dottedStart(text: string, nameStart: number): number {
  let i = nameStart;
  while (i > 0 && text[i - 1] === ".") {
    let j = i - 1;
    while (j > 0 && /[A-Za-z0-9_]/.test(text[j - 1]!)) j -= 1;
    if (j === i - 1) break;
    i = j;
  }
  return i;
}

function matchingParen(text: string, openIndex: number): number {
  let depth = 0;
  for (let i = openIndex; i < text.length; i++) {
    const c = text[i];
    if (c === "(") depth += 1;
    else if (c === ")") {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}
