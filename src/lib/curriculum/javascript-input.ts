/**
 * Lets Scout JavaScript call input("prompt") the same way the Python lab does.
 * The lab wraps the program in an async function, so a bare input() call is
 * rewritten to await input() unless it is already awaited.
 */

export function prepareJavaScriptForAsyncInput(source: string): string {
  const normalized = source.replace(/\r\n/g, "\n");
  return rewriteInputCalls(normalized);
}

function rewriteInputCalls(src: string): string {
  let out = "";
  let i = 0;
  while (i < src.length) {
    const comment = skipComment(src, i);
    if (comment !== null) {
      out += src.slice(i, comment);
      i = comment;
      continue;
    }
    const str = skipString(src, i);
    if (str !== null) {
      out += src.slice(i, str);
      i = str;
      continue;
    }
    if (isInputCall(src, i)) {
      const before = out.replace(/\s+$/g, "");
      if (!/\bawait$/.test(before)) out += "await ";
      out += "input";
      i += 5;
      continue;
    }
    out += src[i];
    i += 1;
  }
  return out;
}

function isInputCall(src: string, i: number): boolean {
  if (!src.startsWith("input", i)) return false;
  const before = i === 0 ? "" : src[i - 1]!;
  if (/[A-Za-z0-9_$]/.test(before)) return false;
  let j = i + 5;
  while (j < src.length && /\s/.test(src[j]!)) j += 1;
  return src[j] === "(";
}

function skipComment(src: string, i: number): number | null {
  if (src[i] === "/" && src[i + 1] === "/") {
    const nl = src.indexOf("\n", i);
    return nl === -1 ? src.length : nl;
  }
  if (src[i] === "/" && src[i + 1] === "*") {
    const end = src.indexOf("*/", i + 2);
    return end === -1 ? src.length : end + 2;
  }
  return null;
}

function skipString(src: string, i: number): number | null {
  const quote = src[i];
  if (quote !== '"' && quote !== "'" && quote !== "`") return null;
  let j = i + 1;
  while (j < src.length) {
    if (src[j] === "\\") {
      j += 2;
      continue;
    }
    if (quote === "`" && src[j] === "$" && src[j + 1] === "{") {
      j += 2;
      let depth = 1;
      while (j < src.length && depth > 0) {
        const comment = skipComment(src, j);
        if (comment !== null) {
          j = comment;
          continue;
        }
        const nested = skipString(src, j);
        if (nested !== null) {
          j = nested;
          continue;
        }
        if (src[j] === "{") depth += 1;
        if (src[j] === "}") depth -= 1;
        j += 1;
      }
      continue;
    }
    if (src[j] === quote) return j + 1;
    j += 1;
  }
  return src.length;
}
