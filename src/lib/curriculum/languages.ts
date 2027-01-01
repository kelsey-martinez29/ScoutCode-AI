/**
 * Requirement 5 languages live in this list so a later language can be added
 * without rewriting the module copy. Scouts complete three different languages
 * from the list, with counselor approval.
 */

export type Requirement5LanguageId = "python" | "javascript" | "lua";

export type Requirement5Language = {
  id: Requirement5LanguageId;
  req: "5a" | "5b" | "5c";
  name: string;
  whereUsed: string;
};

export const REQUIREMENT_5_LANGUAGES: Requirement5Language[] = [
  {
    id: "python",
    req: "5a",
    name: "Python",
    whereUsed: "science, engineering, and AI tools",
  },
  {
    id: "javascript",
    req: "5b",
    name: "JavaScript",
    whereUsed: "web browsers and many apps",
  },
  {
    id: "lua",
    req: "5c",
    name: "Lua",
    whereUsed: "games, including Roblox, and other programs that embed a small language",
  },
];

export function requirement5LanguageNames(): string {
  const names = REQUIREMENT_5_LANGUAGES.map((language) => language.name);
  if (names.length === 0) return "";
  if (names.length === 1) return names[0]!;
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

export const REQUIREMENT_5_LANGUAGE_NOTE = `Scouts complete three different languages with counselor approval. This site currently teaches ${requirement5LanguageNames()}.`;
