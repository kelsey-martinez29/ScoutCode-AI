import { describe, expect, it } from "vitest";
import { deriveScoutPassword, generateScoutPin, isWeakPin } from "./scout-pin";

describe("Scout PINs", () => {
  it("rejects trivially weak PINs", () => {
    for (const pin of ["0000", "1111", "1234", "4321", "2580"]) {
      expect(isWeakPin(pin)).toBe(true);
    }
    expect(isWeakPin("5829")).toBe(false);
  });

  it("generates a non-weak 4-digit PIN", () => {
    const pin = generateScoutPin();
    expect(pin).toMatch(/^\d{4}$/);
    expect(isWeakPin(pin)).toBe(false);
  });

  it("derives a stable long password from the PIN", async () => {
    const a = await deriveScoutPassword("scout-1", "5829");
    const b = await deriveScoutPassword("scout-1", "5829");
    const c = await deriveScoutPassword("scout-1", "5830");
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(a).toHaveLength(64);
  });
});
