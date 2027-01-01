import { useState } from "react";
import { Bug, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CodeEditor } from "@/components/lab/CodeEditor";
import { LabChecklist } from "@/components/lab/LabChecklist";
import { SCHEMA_TABLES } from "@/lib/curriculum/troop-db";
import type { SqlLabMeta } from "@/lib/curriculum/starters";
import type { SaveState } from "@/hooks/use-autosave";
import type { ResponseStatus } from "@/lib/curriculum/modules";

type SqlValue = string | number | null | Uint8Array;
type QueryResult = { columns: string[]; values: SqlValue[][] };
type SqlDatabase = { exec: (sql: string) => QueryResult[]; close: () => void };
type SqlModule = { Database: new () => SqlDatabase };
type InitSqlJs = (options: { locateFile: (file: string) => string }) => Promise<SqlModule>;

let enginePromise: Promise<SqlModule> | null = null;

function loadEngine(): Promise<SqlModule> {
  if (enginePromise) return enginePromise;
  enginePromise = new Promise((resolve, reject) => {
    const fail = (error: unknown) => {
      enginePromise = null;
      reject(error instanceof Error ? error : new Error("Couldn't load the SQL engine."));
    };
    const start = (init: InitSqlJs) => {
      init({ locateFile: (file) => `/sql/${file}` }).then(resolve, fail);
    };
    const existing = (window as unknown as { initSqlJs?: InitSqlJs }).initSqlJs;
    if (existing) {
      start(existing);
      return;
    }
    const script = document.createElement("script");
    script.src = "/sql/sql-wasm.js";
    script.onload = () => {
      const init = (window as unknown as { initSqlJs?: InitSqlJs }).initSqlJs;
      if (!init) {
        fail(new Error("The SQL engine loaded but did not start."));
        return;
      }
      start(init);
    };
    script.onerror = () => fail(new Error("Couldn't load the SQL engine from this site."));
    document.head.appendChild(script);
  });
  return enginePromise;
}

function showValue(value: SqlValue): string {
  if (value == null) return "";
  if (value instanceof Uint8Array) return "(binary)";
  return String(value);
}

export function SqlLab({
  meta,
  code,
  onCode,
  notes,
  onNotes,
  notesState,
  explain,
  explainStatus,
  explainNote,
  onExplain,
  onSubmitExplain,
  explainState,
  explainPrompt,
  showExplain = true,
}: {
  meta: SqlLabMeta;
  code: string;
  onCode: (code: string) => void;
  notes: string;
  onNotes: (notes: string) => void;
  notesState: SaveState;
  explain: string;
  explainStatus: ResponseStatus;
  explainNote: string | null;
  onExplain: (value: string) => void;
  onSubmitExplain: () => void;
  explainState: SaveState;
  explainPrompt: string;
  showExplain?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState(
    "Press Run to build the Troop 99 Camp database in this browser and run your query.",
  );
  const [table, setTable] = useState<QueryResult | null>(null);

  async function run() {
    setBusy(true);
    setError(null);
    setTable(null);
    try {
      const SQL = await loadEngine();
      const db = new SQL.Database();
      try {
        db.exec(meta.seedSql);
        const results = code.trim() ? db.exec(code) : [];
        const last = results.at(-1) ?? null;
        setTable(last);
        if (!last) {
          setNote(
            "Query finished. The sample database was rebuilt, and this query did not return a table.",
          );
        } else if (results.length > 1) {
          setNote(
            `Showing the last result table. ${results.length} statements returned rows. The database is rebuilt on every Run, so DROP or DELETE only lasts until then.`,
          );
        } else {
          setNote(
            `${last.values.length} row${last.values.length === 1 ? "" : "s"}. The sample database is rebuilt on every Run.`,
          );
        }
      } finally {
        db.close();
      }
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "The query could not run.";
      setError(message);
      setNote("The database was not changed on the server. Fix the query and run it again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <section className="card-paper overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-primary px-5 py-3 text-primary-foreground">
          <div>
            <p className="font-display font-bold">{meta.title}</p>
            <p className="text-xs opacity-80">
              {meta.language} · {meta.industry}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="hero"
              size="sm"
              onClick={() => {
                if (confirm("Replace your query with the dues starter?")) onCode(meta.starter);
              }}
            >
              <RotateCcw /> Reset
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                if (confirm("Load the patrol-badges query with two planted bugs?"))
                  onCode(meta.buggy);
              }}
            >
              <Bug /> Load buggy version
            </Button>
            <Button size="sm" onClick={() => void run()} disabled={busy}>
              <Play /> {busy ? "Running…" : "Run"}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setTable(null);
                setError(null);
                setNote(
                  "Database reset. The next Run rebuilds Troop 99 Camp in memory. Nothing here connects to the troop database.",
                );
              }}
            >
              <RotateCcw /> Reset database
            </Button>
          </div>
        </div>
        <CodeEditor
          id="sql-editor"
          label="SQL query editor"
          value={code}
          onChange={onCode}
          minHeight={280}
        />
        <div className="border-t" aria-live="polite">
          <h3 className="bg-forest px-4 py-2 text-sm font-bold text-forest-foreground">Results</h3>
          <p className="px-4 pt-3 text-sm text-muted-foreground">{note}</p>
          {error && (
            <p
              role="alert"
              className="mx-4 mt-3 rounded-lg bg-destructive/10 px-3 py-2 font-mono text-sm text-destructive"
            >
              {error}
            </p>
          )}
          {table && (
            <div className="max-h-80 overflow-auto p-4">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr>
                    {table.columns.map((column) => (
                      <th key={column} className="border bg-muted px-2 py-1 text-left">
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.values.map((row, index) => (
                    <tr key={index}>
                      {row.map((value, cell) => (
                        <td key={`${index}-${cell}`} className="border px-2 py-1">
                          {showValue(value)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
      <div className="space-y-4">
        <aside className="card-paper p-5" aria-label="Database schema">
          <h3 className="font-display text-lg font-bold">Troop 99 Camp schema</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Fictional Scouts only. Your query is the input. WHERE, CASE WHEN, and HAVING are the
            decisions. The result table is the output. SQL runs when you interact with it.
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {SCHEMA_TABLES.map((tableInfo) => (
              <li key={tableInfo.name}>
                <span className="font-mono font-bold">{tableInfo.name}</span>
                <span className="text-muted-foreground"> ({tableInfo.columns.join(", ")})</span>
              </li>
            ))}
          </ul>
        </aside>
        <LabChecklist
          plan="Write the question you want answered, then pseudocode the input (a comparison or filter), the decision (CASE WHEN, WHERE, or HAVING), and the output columns."
          demonstrate="Run at least two queries for your counselor that take different decision paths, such as Scouts who owe dues and Scouts who are paid up."
          samples={meta.samples}
          notes={notes}
          onNotes={onNotes}
          notesState={notesState}
          explainPrompt={explainPrompt}
          explain={explain}
          explainStatus={explainStatus}
          explainNote={explainNote}
          onExplain={onExplain}
          onSubmitExplain={onSubmitExplain}
          explainState={explainState}
          showExplain={showExplain}
        />
      </div>
    </div>
  );
}
