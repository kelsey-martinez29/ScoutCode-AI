import { describe, expect, it } from "vitest";
import { MODULES } from "@/lib/curriculum/modules";
import {
  currentLessonLabel,
  formatExactLocal,
  formatLastActive,
  formatLessonPosition,
  lastActivityAt,
  latestProgress,
  latestTimestamp,
} from "./scout-activity";

const m1 = MODULES.find((m) => m.id === "m1")!;
const m5 = MODULES.find((m) => m.id === "m5")!;

function localIso(
  year: number,
  monthIndex: number,
  day: number,
  hour: number,
  minute: number,
): string {
  return new Date(year, monthIndex, day, hour, minute).toISOString();
}

describe("last activity", () => {
  it("picks the newest timestamp across responses, drafts, and lesson progress", () => {
    expect(
      lastActivityAt(
        "scout-a",
        [{ scout_id: "scout-a", updated_at: "2026-12-20T10:00:00.000Z" }],
        [{ scout_id: "scout-a", updated_at: "2026-12-28T18:00:00.000Z" }],
        [{ scout_id: "scout-a", updated_at: "2026-12-27T09:00:00.000Z" }],
      ),
    ).toBe("2026-12-28T18:00:00.000Z");
  });

  it("ignores other Scouts and invalid timestamps", () => {
    expect(
      lastActivityAt(
        "scout-a",
        [
          { scout_id: "scout-b", updated_at: "2026-12-31T23:00:00.000Z" },
          { scout_id: "scout-a", updated_at: "not-a-date" },
        ],
        [],
        [{ scout_id: "scout-a", updated_at: "2026-12-21T08:00:00.000Z" }],
      ),
    ).toBe("2026-12-21T08:00:00.000Z");
    expect(latestTimestamp([null, undefined, "bogus"])).toBeNull();
  });

  it("returns null when the Scout has no saved work", () => {
    expect(lastActivityAt("scout-a", [], [], [])).toBeNull();
    expect(formatLastActive(null)).toBe("Not started yet");
    expect(formatLastActive(undefined)).toBe("Not started yet");
  });
});

describe("friendly last-active text", () => {
  const now = new Date(2026, 11, 28, 15, 0);

  it("uses minutes, Yesterday, and a short date", () => {
    expect(formatLastActive(localIso(2026, 11, 28, 14, 48), now)).toBe("12 minutes ago");
    expect(formatLastActive(localIso(2026, 11, 27, 18, 0), now)).toBe("Yesterday");
    expect(formatLastActive(localIso(2026, 11, 20, 9, 0), now)).toMatch(/Dec 20/);
  });

  it("shows the exact local time on a 12-hour clock", () => {
    const exact = formatExactLocal(localIso(2026, 11, 28, 15, 45));
    expect(exact).toMatch(/3:45/);
    expect(exact).not.toMatch(/15:45/);
    expect(exact.toLowerCase()).toMatch(/p\.?m\.?/);
  });
});

describe("lesson page mapping", () => {
  it("maps a lesson step to the module page and lesson title", () => {
    expect(formatLessonPosition("m5", 2)).toBe(
      `Module 5 · Page 3 of ${m5.lesson.length}: ${m5.lesson[2]!.title}`,
    );
    expect(formatLessonPosition("m1", 0)).toBe(
      `Module 1 · Page 1 of ${m1.lesson.length}: ${m1.lesson[0]!.title}`,
    );
  });

  it("clamps a step that is past the last module page", () => {
    const lastLesson = formatLessonPosition("m1", 0);
    expect(formatLessonPosition("m1", -4)).toBe(lastLesson);
    const review = formatLessonPosition("m1", 10_000);
    expect(review).toBe("Module 1 · Review");
    expect(formatLessonPosition("m1", m1.lesson.length + m1.questions.length)).toBe(
      "Module 1 · Review",
    );
  });

  it("shows questions after the lesson cards", () => {
    expect(formatLessonPosition("m1", m1.lesson.length)).toBe(
      `Module 1 · Question 1 of ${m1.questions.length}`,
    );
  });

  it("uses the most recently updated module for the current page", () => {
    expect(
      currentLessonLabel([
        {
          scout_id: "scout-a",
          module_id: "m1",
          step: 1,
          updated_at: "2026-12-20T10:00:00.000Z",
        },
        {
          scout_id: "scout-a",
          module_id: "m5",
          step: 2,
          updated_at: "2026-12-28T18:00:00.000Z",
        },
      ]),
    ).toBe(`Module 5 · Page 3 of ${m5.lesson.length}: ${m5.lesson[2]!.title}`);
    expect(currentLessonLabel([])).toBe("Not started yet");
    expect(
      latestProgress([
        {
          scout_id: "scout-a",
          module_id: "m2",
          step: 0,
          updated_at: "2026-12-01T00:00:00.000Z",
        },
      ])?.module_id,
    ).toBe("m2");
  });
});
