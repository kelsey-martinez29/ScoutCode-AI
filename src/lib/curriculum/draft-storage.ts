import type { LocalDraftKey } from "./starters";

export type LocalDraft = { code: string; explanation: string };

function draftKey(scoutId: string, storageLab: LocalDraftKey) {
  return `scoutcode-draft:${scoutId}:${storageLab}`;
}

function legacyKey(scoutId: string, storageLab: LocalDraftKey) {
  return `scoutcode-legacy:${scoutId}:${storageLab}`;
}

export function readLocalDraft(scoutId: string, storageLab: LocalDraftKey): LocalDraft | null {
  try {
    const raw = localStorage.getItem(draftKey(scoutId, storageLab));
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return null;
    const record = value as Record<string, unknown>;
    const code = record["code"];
    const explanation = record["explanation"];
    if (typeof code !== "string") return null;
    return { code, explanation: typeof explanation === "string" ? explanation : "" };
  } catch {
    return null;
  }
}

export function writeLocalDraft(scoutId: string, storageLab: LocalDraftKey, draft: LocalDraft) {
  try {
    localStorage.setItem(draftKey(scoutId, storageLab), JSON.stringify(draft));
  } catch {
    /* A full or private-mode browser can still edit; the server save remains the record. */
  }
}

/** Keep an older Scratch, web, SQL, or Lua draft in this browser before a new save replaces a slot. */
export function backupLegacyDraft(scoutId: string, storageLab: LocalDraftKey, previous: string) {
  if (!previous.trim()) return;
  try {
    const key = legacyKey(scoutId, storageLab);
    if (!localStorage.getItem(key)) localStorage.setItem(key, previous);
  } catch {
    /* Best-effort copy. The database row is still unchanged until a later successful save. */
  }
}

export function readLegacyBackup(scoutId: string, storageLab: LocalDraftKey): string | null {
  try {
    return localStorage.getItem(legacyKey(scoutId, storageLab));
  } catch {
    return null;
  }
}
