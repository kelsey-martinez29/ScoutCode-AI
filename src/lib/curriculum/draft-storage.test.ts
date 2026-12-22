import { beforeEach, describe, expect, it } from "vitest";
import {
  backupLegacyDraft,
  readLegacyBackup,
  readLocalDraft,
  writeLocalDraft,
} from "./draft-storage";

describe("draft mirror", () => {
  beforeEach(() => localStorage.clear());

  it("round-trips a draft and keeps the first legacy copy", () => {
    writeLocalDraft("scout-1", "scratch", {
      code: '{"html":"","css":"","js":""}',
      explanation: "plan",
    });
    expect(readLocalDraft("scout-1", "scratch")).toEqual({
      code: '{"html":"","css":"","js":""}',
      explanation: "plan",
    });
    backupLegacyDraft("scout-1", "scratch", "when green flag clicked");
    backupLegacyDraft("scout-1", "scratch", "newer text that must not replace the backup");
    expect(readLegacyBackup("scout-1", "scratch")).toBe("when green flag clicked");
    expect(readLocalDraft("scout-2", "python")).toBeNull();
  });
});
