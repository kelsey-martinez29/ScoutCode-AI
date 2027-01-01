import fs from "node:fs";
import Module from "node:module";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { BADGES_FIXED_SQL, DUES_STARTER_SQL, TROOP_SEED_SQL } from "./troop-db";
import { buildWebSrcdoc } from "./web-preview";
import {
  LABS,
  formatStoredDraft,
  isLegacyWebDraft,
  parseWebDraft,
  serializeWebDraft,
  storageLabFor,
} from "./starters";

const require = createRequire(import.meta.url);

type SqlDatabase = {
  exec: (sql: string) => { columns: string[]; values: (string | number | null)[][] }[];
  close: () => void;
};

function loadSqlJs() {
  const filename = path.join(process.cwd(), "public/sql/sql-wasm.js");
  const wrapped = Module.wrap(fs.readFileSync(filename, "utf8"));
  const compiled = vm.runInThisContext(wrapped, { filename }) as (
    exports: Record<string, unknown>,
    require: NodeRequire,
    module: { exports: unknown },
    filename: string,
    dirname: string,
  ) => void;
  const module = {
    exports: {} as {
      default?: (options: {
        locateFile: () => string;
      }) => Promise<{ Database: new () => SqlDatabase }>;
    },
  };
  compiled(module.exports, require, module, filename, path.dirname(filename));
  const init =
    module.exports.default ??
    (module.exports as unknown as (options: {
      locateFile: () => string;
    }) => Promise<{ Database: new () => SqlDatabase }>);
  return init;
}

describe("lab storage", () => {
  it("keeps the database lab values the schema already allows", () => {
    expect(storageLabFor("python")).toBe("python");
    expect(storageLabFor("javascript")).toBe("scratch");
    expect(storageLabFor("lua")).toBe("lua");
    expect(LABS.filter((lab) => lab.required).map((lab) => lab.req)).toEqual(["5a", "5b", "5c"]);
    expect(LABS.filter((lab) => !lab.required).map((lab) => lab.id)).toEqual(["web", "sql"]);
  });

  it("treats old Scratch text as legacy and round-trips web files", () => {
    expect(isLegacyWebDraft("when green flag clicked")).toBe(true);
    expect(parseWebDraft("when green flag clicked")).toBeNull();
    const files = { html: "<p>Hi</p>", css: "p{}", js: "console.log(1)" };
    expect(parseWebDraft(serializeWebDraft(files))).toEqual(files);
    expect(formatStoredDraft("web", "when green flag clicked")).toContain("Earlier Scratch draft");
    expect(formatStoredDraft("sql", "SELECT 1")).toBe("SELECT 1");
    expect(formatStoredDraft("javascript", serializeWebDraft(files))).toContain(
      "Earlier web-page draft",
    );
    expect(formatStoredDraft("lua", "SELECT 1")).toContain("Earlier SQL draft");
  });
});

describe("web preview", () => {
  it("locks the preview to inline code and forwards console messages", () => {
    const doc = buildWebSrcdoc({
      html: "<p id='out'></p>",
      css: "p { color: blue }",
      js: "console.log('hi')",
    });
    expect(doc).toContain("default-src 'none'");
    expect(doc).toContain("script-src 'unsafe-inline'");
    expect(doc).toContain("scoutcode-preview");
    expect(doc).not.toContain("allow-same-origin");
    expect(doc).toContain("console.log('hi')");
  });
});

describe("troop database", () => {
  it("answers the dues starter and the fixed badge query", async () => {
    const initSqlJs = loadSqlJs();
    const SQL = await initSqlJs({
      locateFile: () => path.join(process.cwd(), "public/sql/sql-wasm.wasm"),
    });
    const db = new SQL.Database();
    db.exec(TROOP_SEED_SQL);
    const dues = db.exec(DUES_STARTER_SQL)[0]!;
    const byName = new Map(dues.values.map((row) => [row[0], row]));
    expect(byName.get("Blair")).toEqual(["Blair", 5, "Owes"]);
    expect(byName.get("Eden")).toEqual(["Eden", -5, "Paid up"]);
    expect(byName.get("Drew")).toEqual(["Drew", 10, "Owes"]);
    const badges = db.exec(BADGES_FIXED_SQL)[0]!;
    expect(badges.values).toEqual([
      ["Owls", 7],
      ["Foxes", 6],
      ["Eagles", 5],
    ]);
    expect(() =>
      db.exec(
        "SELECT s.patrol FROM scouts AS s JOIN scout_badges AS sb ON sb.scout_id = s.scout_id",
      ),
    ).toThrow();
    db.close();
  });
});
