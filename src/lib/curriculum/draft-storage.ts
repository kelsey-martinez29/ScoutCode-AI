import type { StorageLab } from "./starters";

export type LocalDraft = { code: string; explanation: string };

function draftKey(scoutId: string, storageLab: StorageLab) {
  return `scoutcode-draft:${scoutId}:${storageLab}`;
}

function legacyKey(scoutId: string, storageLab: StorageLab) {
  return `scoutcode-legacy:${scoutId}:${storageLab}`;
}

export function readLocalDraft(scoutId: string, storageLab: StorageLab): LocalDraft | null {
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

export function writeLocalDraft(scoutId: string, storageLab: StorageLab, draft: LocalDraft) {
  try {
    localStorage.setItem(draftKey(scoutId, storageLab), JSON.stringify(draft));
  } catch {
    /* A full or private-mode browser can still edit; the server save remains the record. */
  }
}

/** Keep an older Scratch or Lua draft in this browser before a new save replaces the single database slot. */
export function backupLegacyDraft(scoutId: string, storageLab: StorageLab, previous: string) {
  if (!previous.trim()) return;
  try {
    const key = legacyKey(scoutId, storageLab);
    if (!localStorage.getItem(key)) localStorage.setItem(key, previous);
  } catch {
    /* Best-effort copy. The database row is still unchanged until a later successful save. */
  }
}

export function readLegacyBackup(scoutId: string, storageLab: StorageLab): string | null {
  try {
    return localStorage.getItem(legacyKey(scoutId, storageLab));
  } catch {
    return null;
  }
}
