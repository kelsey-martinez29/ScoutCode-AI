const WEAK_PINS = new Set([
  "0000",
  "1111",
  "2222",
  "3333",
  "4444",
  "5555",
  "6666",
  "7777",
  "8888",
  "9999",
  "1234",
  "4321",
  "0123",
  "3210",
  "1122",
  "1212",
  "1010",
  "2580",
]);

export function isFourDigitPin(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}

export function isWeakPin(pin: string): boolean {
  if (!isFourDigitPin(pin) || WEAK_PINS.has(pin)) return true;
  const digits = pin.split("").map(Number);
  const ascending = digits.every((n, i) => i === 0 || n === (digits[i - 1] ?? 0) + 1);
  const descending = digits.every((n, i) => i === 0 || n === (digits[i - 1] ?? 0) - 1);
  return ascending || descending;
}

export function generateScoutPin(): string {
  for (let i = 0; i < 50; i++) {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    const pin = String((buf[0] ?? 0) % 10000).padStart(4, "0");
    if (!isWeakPin(pin)) return pin;
  }
  return "5829";
}

export function pinPepper(): string {
  const pepper = process.env["SCOUT_PIN_PEPPER"];
  if (pepper) return pepper;
  if (process.env["NODE_ENV"] === "production") {
    throw new Error("SCOUT_PIN_PEPPER is not configured.");
  }
  return "dev-only-scout-pin-pepper";
}

/** Derive a long Supabase Auth password from the 4-digit PIN. The PIN itself is never stored. */
export async function deriveScoutPassword(scoutId: string, pin: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(pinPepper()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${scoutId}:${pin}`));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function generateRosterSlug(): string {
  const alphabet = "abcdefghijkmnopqrstuvwxyz23456789";
  const buf = new Uint32Array(16);
  crypto.getRandomValues(buf);
  return [...buf].map((v) => alphabet[v % alphabet.length]).join("");
}
