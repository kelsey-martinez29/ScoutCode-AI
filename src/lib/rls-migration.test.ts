import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const sql = readFileSync("drizzle/migrations/0001_counselor_isolation_and_initials.sql", "utf8");

describe("counselor isolation migration", () => {
  it("scopes counselor reads to owned Scouts", () => {
    expect(sql).toContain("counselor_id = auth.uid()");
    expect(sql).toContain("counselor_owns_scout");
    expect(sql).toContain('CREATE POLICY "scout reads self, counselor reads own"');
    expect(sql).toContain('DROP POLICY IF EXISTS "scout reads self, counselor reads all"');
  });

  it("drops stored first names and keeps optional middle initials", () => {
    expect(sql).toContain("DROP COLUMN first_name");
    expect(sql).toContain("middle_initial");
    expect(sql).toContain("first_initial");
  });
});
