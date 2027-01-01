import { describe, expect, it } from "vitest";
import { canAddScout, countOwnedScouts, remainingRosterSpots } from "./roster-limit";

describe("per-counselor roster limit", () => {
  const counselorA = "counselor-a";
  const counselorB = "counselor-b";
  const scouts = [
    ...Array.from({ length: 14 }, (_, i) => ({ id: `a${i}`, counselor_id: counselorA })),
    ...Array.from({ length: 15 }, (_, i) => ({ id: `b${i}`, counselor_id: counselorB })),
  ];

  it("allows a counselor's 15th Scout", () => {
    expect(countOwnedScouts(scouts, counselorA)).toBe(14);
    expect(canAddScout(countOwnedScouts(scouts, counselorA))).toBe(true);
    expect(remainingRosterSpots(14)).toBe(1);
  });

  it("rejects a counselor's 16th Scout", () => {
    const withFifteenth = [...scouts, { id: "a14", counselor_id: counselorA }];
    expect(countOwnedScouts(withFifteenth, counselorA)).toBe(15);
    expect(canAddScout(15)).toBe(false);
  });

  it("does not count another counselor's Scouts", () => {
    expect(countOwnedScouts(scouts, counselorA)).toBe(14);
    expect(countOwnedScouts(scouts, counselorB)).toBe(15);
    expect(canAddScout(countOwnedScouts(scouts, counselorB))).toBe(false);
  });
});
