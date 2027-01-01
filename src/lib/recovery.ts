import { CODE_ALPHABET } from "./codes";

export const RECOVERY_CODE_COUNT = 8;

function randomChars(n: number): string {
  const out: string[] = [];
  const buf = new Uint32Array(n * 2);
  while (out.length < n) {
    crypto.getRandomValues(buf);
    for (const v of buf) {
      const limit = Math.floor(0xffffffff / CODE_ALPHABET.length) * CODE_ALPHABET.length;
      if (v < limit) out.push(CODE_ALPHABET.charAt(v % CODE_ALPHABET.length));
      if (out.length === n) break;
    }
  }
  return out.join("");
}

export function generateRecoveryCode(): string {
  return randomChars(16).match(/.{4}/g)!.join("-");
}

export function generateRecoveryCodes(count = RECOVERY_CODE_COUNT): string[] {
  return Array.from({ length: count }, generateRecoveryCode);
}

export function normalizeRecoveryCode(code: string): string {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export async function hashRecoveryCode(code: string): Promise<string> {
  const normalized = normalizeRecoveryCode(code);
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(normalized));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
