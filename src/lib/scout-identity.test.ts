import { describe, expect, it } from "vitest";
import { formatScoutInitials, pickerLabels } from "./scout-identity";

describe("Scout initials", () => {
  it("formats first and last initials", () => {
    expect(formatScoutInitials({ first_initial: "A", middle_initial: null, last_initial: "Q" })).toBe("A.Q.");
  });

  it("includes an optional middle initial", () => {
    expect(formatScoutInitials({ first_initial: "a", middle_initial: "m", last_initial: "q" })).toBe("A.M.Q.");
  });

  it("numbers duplicate initials on the picker", () => {
    expect(
      pickerLabels([
        { id: "1", first_initial: "A", middle_initial: null, last_initial: "Q" },
        { id: "2", first_initial: "B", middle_initial: null, last_initial: "X" },
        { id: "3", first_initial: "A", middle_initial: null, last_initial: "Q" },
      ]),
    ).toEqual([
      { id: "1", label: "A.Q. (1)" },
      { id: "2", label: "B.X." },
      { id: "3", label: "A.Q. (2)" },
    ]);
  });
});
