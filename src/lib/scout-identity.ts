export type ScoutInitials = {
  first_initial: string;
  middle_initial: string | null;
  last_initial: string;
};

const LETTER = /^[A-Za-z]$/;

export function normalizeInitial(value: string): string {
  return value.trim().toUpperCase();
}

export function isInitialLetter(value: string): boolean {
  return LETTER.test(value.trim());
}

/** Display like "A.Q." or "A.M.Q." when a middle initial is present. */
export function formatScoutInitials(scout: ScoutInitials): string {
  const first = scout.first_initial.trim().toUpperCase();
  const last = scout.last_initial.trim().toUpperCase();
  const middle = scout.middle_initial?.trim().toUpperCase();
  return middle ? `${first}.${middle}.${last}.` : `${first}.${last}.`;
}

export function formatScoutLabel(scout: ScoutInitials & { account_id: string }): string {
  return `${formatScoutInitials(scout)} (${scout.account_id})`;
}

/** Picker labels: "A.Q." or "A.Q. (2)" when initials collide. Internal id stays the key. */
export function pickerLabels<T extends ScoutInitials & { id: string }>(
  scouts: T[],
): { id: string; label: string }[] {
  const counts = new Map<string, number>();
  for (const scout of scouts) {
    const key = formatScoutInitials(scout);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const seen = new Map<string, number>();
  return scouts.map((scout) => {
    const base = formatScoutInitials(scout);
    if ((counts.get(base) ?? 0) < 2) return { id: scout.id, label: base };
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return { id: scout.id, label: `${base} (${n})` };
  });
}
