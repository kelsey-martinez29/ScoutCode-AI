import { describe, expect, it } from "vitest";
import {
  REQUIREMENT_5_LANGUAGE_NOTE,
  REQUIREMENT_5_LANGUAGES,
  requirement5LanguageNames,
} from "./languages";

describe("requirement 5 languages", () => {
  it("lists Python, JavaScript, and Lua as data", () => {
    expect(REQUIREMENT_5_LANGUAGES.map((language) => language.id)).toEqual([
      "python",
      "javascript",
      "lua",
    ]);
    expect(REQUIREMENT_5_LANGUAGES.map((language) => language.req)).toEqual(["5a", "5b", "5c"]);
    expect(requirement5LanguageNames()).toBe("Python, JavaScript, and Lua");
    expect(REQUIREMENT_5_LANGUAGE_NOTE).toContain("counselor approval");
  });
});
