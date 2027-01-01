export const MAX_SCOUTS_PER_COUNSELOR = 15;

export function rosterLimitMessage(max = MAX_SCOUTS_PER_COUNSELOR): string {
  return `Each counselor may have at most ${max} Scout accounts.`;
}

export function remainingRosterSpots(count: number, max = MAX_SCOUTS_PER_COUNSELOR): number {
  return Math.max(0, max - count);
}

export function canAddScout(count: number, max = MAX_SCOUTS_PER_COUNSELOR): boolean {
  return count < max;
}

/** Count only this counselor's Scouts. Another counselor's roster does not apply. */
export function countOwnedScouts(
  scouts: { counselor_id: string | null }[],
  counselorId: string,
): number {
  return scouts.filter((s) => s.counselor_id === counselorId).length;
}
