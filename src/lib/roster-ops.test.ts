import { describe, expect, it } from "vitest";
import { createMemoryAdmin } from "./memory-admin";
import {
  countCounselorScouts,
  createOwnedScout,
  deleteOwnedScout,
  getOwnedScout,
} from "./roster-ops";
import { deriveScoutPassword } from "./scout-pin";
import { listActiveRosterPicker, scoutOnCounselorRoster } from "./scout-login";
import { tooManyAttempts } from "./rate-limit";

const counselorA = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
const counselorB = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";

describe("roster ownership, delete, and PIN sign-in", () => {
  it("lets a counselor create a 15th Scout and blocks the 16th", async () => {
    const admin = createMemoryAdmin({
      scouts: Array.from({ length: 14 }, (_, i) => ({
        id: `a-${i}`,
        counselor_id: counselorA,
        account_id: `T99-AAAAA${i}`,
      })),
    });
    expect(await countCounselorScouts(admin, counselorA)).toBe(14);
    const created = await createOwnedScout(admin, counselorA, "A", null, "Q", false, "5829");
    expect(created.pin).toBe("5829");
    expect(await countCounselorScouts(admin, counselorA)).toBe(15);
    await expect(createOwnedScout(admin, counselorA, "B", null, "X", false)).rejects.toThrow(/15/);
  });

  it("does not count another counselor's Scouts toward the limit", async () => {
    const admin = createMemoryAdmin({
      scouts: Array.from({ length: 15 }, (_, i) => ({
        id: `b-${i}`,
        counselor_id: counselorB,
      })),
    });
    expect(await countCounselorScouts(admin, counselorA)).toBe(0);
    const created = await createOwnedScout(admin, counselorA, "C", "D", "E", false, "5829");
    expect(created.name).toBe("C.D.E.");
  });

  it("prevents counselor A from reading or deleting counselor B's Scout", async () => {
    const admin = createMemoryAdmin({
      scouts: [
        {
          id: "scout-b",
          counselor_id: counselorB,
          account_id: "T99-BBBBBB",
          first_initial: "B",
          middle_initial: null,
          last_initial: "X",
          active: true,
        },
      ],
    });
    expect(await getOwnedScout(admin, counselorA, "scout-b")).toBeNull();
    expect(await deleteOwnedScout(admin, counselorA, "scout-b")).toEqual({
      ok: false,
      error: "Scout not found",
    });
    expect(admin.tables["scouts"]).toHaveLength(1);
  });

  it("deletes an owned Scout and that Scout's login attempts", async () => {
    const admin = createMemoryAdmin({
      scouts: [
        {
          id: "scout-a",
          counselor_id: counselorA,
          account_id: "T99-AAAAAA",
          first_initial: "A",
          middle_initial: null,
          last_initial: "Q",
          active: true,
        },
      ],
      login_attempts: [{ account_key: "scout:scout-a", success: false }],
    });
    expect(await deleteOwnedScout(admin, counselorA, "scout-a")).toEqual({ ok: true });
    expect(admin.tables["scouts"]).toHaveLength(0);
    expect(admin.tables["login_attempts"]).toHaveLength(0);
  });

  it("accepts the correct PIN password and locks after 5 failures", async () => {
    const scoutId = "scout-a";
    const pin = "5829";
    const password = await deriveScoutPassword(scoutId, pin);
    expect(await deriveScoutPassword(scoutId, pin)).toBe(password);
    expect(await deriveScoutPassword(scoutId, "5828")).not.toBe(password);

    const attempts = Array.from({ length: 5 }, () => ({
      account_key: `scout:${scoutId}`,
      ip: "203.0.113.9",
      success: false,
      created_at: new Date().toISOString(),
    }));
    const admin = createMemoryAdmin({ login_attempts: attempts });
    expect(await tooManyAttempts(admin, `scout:${scoutId}`, "203.0.113.9")).toBe(true);
  });

  it("does not let a Scout from counselor B sign in through counselor A's link", async () => {
    const admin = createMemoryAdmin({
      counselors: [
        { id: counselorA, roster_slug: "slug-aaaaaaa" },
        { id: counselorB, roster_slug: "slug-bbbbbbb" },
      ],
      scouts: [
        {
          id: "scout-b",
          counselor_id: counselorB,
          account_id: "T99-BBBBBB",
          first_initial: "B",
          middle_initial: null,
          last_initial: "X",
          active: true,
          created_at: "2026-01-01",
        },
      ],
    });
    const rosterA = await listActiveRosterPicker(admin, "slug-aaaaaaa");
    expect(rosterA?.scouts).toEqual([]);
    expect(await scoutOnCounselorRoster(admin, "slug-aaaaaaa", "scout-b")).toBeNull();
    expect(await scoutOnCounselorRoster(admin, "slug-bbbbbbb", "scout-b")).toMatchObject({
      id: "scout-b",
    });
  });
});
