import type { WebFiles } from "./starters";

/** postMessage marker. The parent accepts a message only from the preview iframe. */
export const PREVIEW_MESSAGE_SOURCE = "scoutcode-preview";

const BRIDGE = `<script>
(function () {
  function send(level, message) {
    parent.postMessage({ source: "${PREVIEW_MESSAGE_SOURCE}", level: level, message: String(message) }, "*");
  }
  ["log", "warn", "error"].forEach(function (level) {
    var orig = console[level];
    console[level] = function () {
      var parts = Array.prototype.slice.call(arguments).map(function (value) {
        if (typeof value === "string") return value;
        try { return JSON.stringify(value); } catch (err) { return String(value); }
      });
      send(level, parts.join(" "));
      if (orig) orig.apply(console, arguments);
    };
  });
  window.onerror = function (message, source, line) {
    send("error", String(message) + (line ? " (line " + line + ")" : ""));
  };
  window.onunhandledrejection = function (event) {
    var reason = event && event.reason;
    send("error", reason && reason.message ? String(reason.message) : String(reason));
  };
})();
</script>`;

/** Build a sandboxed preview document. The iframe must use sandbox="allow-scripts" and must not set allow-same-origin. */
export function buildWebSrcdoc(files: WebFiles): string {
  const css = escapeStyle(files.css);
  const js = escapeScript(files.js);
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:;">
<style>${css}</style>
</head>
<body>
${BRIDGE}
${files.html}
<script>
${js}
</script>
</body>
</html>`;
}

function escapeStyle(css: string): string {
  return css.replace(/<\/style/gi, "<\\/style");
}

function escapeScript(js: string): string {
  return js.replace(/<\/script/gi, "<\\/script");
}
