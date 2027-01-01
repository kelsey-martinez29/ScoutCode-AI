import { BADGES_BUGGY_SQL, DUES_STARTER_SQL, TROOP_SEED_SQL } from "./troop-db";

/**
 * Requirement 5 labs use Python, JavaScript, and Lua.
 * The database still allows only python, scratch, and lua in code_drafts.lab,
 * so JavaScript reuses the scratch slot. Older web drafts lived in scratch,
 * and older SQL drafts lived in lua. Optional web and SQL practice save in
 * this browser only.
 */
export type LabId = "python" | "javascript" | "lua" | "web" | "sql";
export type StorageLab = "python" | "scratch" | "lua";
export type LocalDraftKey = StorageLab | "web-optional" | "sql-optional";

export type WebFiles = { html: string; css: string; js: string };

type LabBase = {
  id: LabId;
  storageLab: StorageLab | null;
  localKey: LocalDraftKey;
  req: string;
  title: string;
  language: string;
  industry: string;
  explainQuestionId: string | null;
  samples: string[];
  required: boolean;
};

export type PythonLabMeta = LabBase & { kind: "python"; starter: string; buggy: string };
export type JavaScriptLabMeta = LabBase & { kind: "javascript"; starter: string; buggy: string };
export type LuaLabMeta = LabBase & { kind: "lua"; starter: string; buggy: string };
export type WebLabMeta = LabBase & { kind: "web"; starter: WebFiles; buggy: WebFiles };
export type SqlLabMeta = LabBase & { kind: "sql"; starter: string; buggy: string; seedSql: string };
export type LabMeta = PythonLabMeta | JavaScriptLabMeta | LuaLabMeta | WebLabMeta | SqlLabMeta;
export type ConsoleLabMeta = PythonLabMeta | JavaScriptLabMeta | LuaLabMeta;

export const PYTHON_STARTER = `# Campout Packing Helper
# Input: tonight's low temperature. Decisions: if / elif / else. Output: a packing list.

temperature = int(input("What is the low temperature tonight (F)? "))

packing = ["tent", "water bottle", "flashlight"]

if temperature < 40:
    packing.append("winter sleeping bag")
    packing.append("warm hat")
elif temperature < 60:
    packing.append("fleece jacket")
else:
    packing.append("bug spray")

print("Pack these items:")
for item in packing:
    print("-", item)
`;

export const PYTHON_BUGGY = `# Patrol Dues Tracker
# Read the required dues and what three Scouts paid.
# Decide whether each Scout is behind, even, or ahead, then print a total.
# Two bugs are planted in this program.

required = input("How much dues should each Scout pay? ")

names = ["Scout 1", "Scout 2", "Scout 3"]
paid = []
for name in names:
    paid.append(int(input("How much did " + name + " pay? ")))

total = 0
print("Patrol dues check")
for i in range(3):
    amount = paid[i]
    total = total + amount
    if amount < required:
        label = "behind"
    elif amount < required:
        label = "even"
    else:
        label = "ahead"
    print(names[i] + ": " + label)

print("Total collected:", total)
`;

export const JAVASCRIPT_STARTER = `// Trail Snack Helper
// Input: how many miles the hike is. Decision: if / else if / else. Output: a snack plan.

const raw = input("How many miles is today's hike? ");
const miles = Number(raw);

if (raw.trim() === "" || Number.isNaN(miles)) {
  print("Type a number of miles.");
} else if (miles < 2) {
  print("Short hike: pack a water bottle and a granola bar.");
} else if (miles < 6) {
  print("Medium hike: pack water, a sandwich, and a piece of fruit.");
} else {
  print("Long hike: pack extra water, lunch, and a salty snack.");
}
`;

export const JAVASCRIPT_BUGGY = `// Meeting Roll Call
// Read how many Scouts a patrol expected and how many came.
// Decide whether the patrol is short, full, or over, then print the count.
// Two bugs are planted in this program.

const expected = input("How many Scouts did the patrol expect? ");
const came = Number(input("How many Scouts came? "));

print("Roll call");
if (came < expected) {
  print("The patrol is short.");
} else if (came < expected) {
  print("The patrol is full.");
} else {
  print("The patrol has extra Scouts.");
}
print("Came: " + came);
`;

export const LUA_STARTER = `-- Lantern Check
-- Input: hours until lights out, and battery percent. Decision: if / elseif / else. Output: a lantern plan.

local hours = tonumber(input("How many hours until lights out? "))
local battery = tonumber(input("What percent is the lantern battery? "))

if hours == nil or battery == nil then
  print("Type numbers for hours and battery percent.")
elseif battery < 20 then
  print("Battery is low. Use the lantern only for the walk to the tent.")
elseif hours > 3 and battery < 50 then
  print("Save the lantern. Switch to a flashlight for camp chores.")
else
  print("Battery looks fine for evening activities.")
end
`;

export const LUA_BUGGY = `-- Patrol Snack Count
-- Read how many snacks the patrol packed and how many Scouts are hungry.
-- Decide whether there are enough snacks, then print the leftover count.
-- Two bugs are planted in this program.

local snacks = input("How many snacks did the patrol pack? ")
local hungry = tonumber(input("How many Scouts want a snack? "))

print("Snack check")
if snacks < hungry then
  print("Not enough snacks.")
elseif snacks < hungry then
  print("Exactly enough snacks.")
else
  print("There are extra snacks.")
end
print("Snacks packed: " .. snacks)
`;

const WEB_STARTER: WebFiles = {
  html: `<main>
  <h1>Temperature Message</h1>
  <label for="temp">Temperature (°F)</label>
  <input id="temp" type="number" value="72">
  <button id="go" type="button">Convert</button>
  <p id="result">Enter a temperature and press Convert.</p>
</main>`,
  css: `body { font-family: sans-serif; margin: 24px; }
main { max-width: 28rem; }
label, input, button, p { display: block; margin: 8px 0; }
input, button { font-size: 1rem; padding: 6px 8px; }
#result { font-weight: bold; }`,
  js: `document.getElementById("go").addEventListener("click", function () {
  var raw = document.getElementById("temp").value;
  var f = Number(raw);
  var result = document.getElementById("result");
  if (raw.trim() === "" || Number.isNaN(f)) {
    result.textContent = "Type a number of degrees Fahrenheit.";
    return;
  }
  var c = Math.round((f - 32) * 5 / 9);
  var message;
  if (f < 40) {
    message = c + "°C — that's cold. Pack something warm.";
  } else if (f < 75) {
    message = c + "°C — a mild day.";
  } else {
    message = c + "°C — that's hot. Bring water.";
  }
  result.textContent = message;
});`,
};

const WEB_BUGGY: WebFiles = {
  html: `<main>
  <h1>Traffic Light Helper</h1>
  <label for="color">What color is the light?</label>
  <select id="color">
    <option value="red">Red</option>
    <option value="yellow">Yellow</option>
    <option value="green">Green</option>
  </select>
  <button id="show" type="button">What should I do?</button>
  <p id="advice">Choose a color, then press the button.</p>
</main>`,
  css: `body { font-family: sans-serif; margin: 24px; }
label, select, button, p { display: block; margin: 8px 0; }
#advice { font-weight: bold; font-size: 1.25rem; }`,
  js: `var color = document.getElementById("color").value;
var out = document.getElementById("message");

document.getElementById("show").addEventListener("click", function () {
  color = document.getElementById("color").value;
  var advice;
  if (color = "red") {
    advice = "Stop";
  } else if (color === "yellow") {
    advice = "Slow down";
  } else if (color === "green") {
    advice = "Go";
  } else {
    advice = "Pick a light color.";
  }
  out.textContent = advice;
});`,
};

export const REQUIREMENT_LABS: [PythonLabMeta, JavaScriptLabMeta, LuaLabMeta] = [
  {
    kind: "python",
    id: "python",
    storageLab: "python",
    localKey: "python",
    req: "5a",
    title: "Python: Campout Packing Helper",
    language: "Python",
    industry: "Science, engineering, and AI",
    explainQuestionId: "5d.q1",
    required: true,
    starter: PYTHON_STARTER,
    buggy: PYTHON_BUGGY,
    samples: [
      "32°F packs a winter sleeping bag and a warm hat (below 40).",
      "40°F and 59°F pack a fleece jacket (40 up to, but not including, 60).",
      "60°F and 75°F pack bug spray.",
      "Tent, water bottle, and flashlight are always on the list.",
      "Dues challenge after both fixes: required 10 with payments 10, 8, and 12 prints even, behind, ahead, and total 30. Before the fixes, comparing a number with the text from input() raises a TypeError, and an equal payment is not labeled even.",
    ],
  },
  {
    kind: "javascript",
    id: "javascript",
    storageLab: "scratch",
    localKey: "scratch",
    req: "5b",
    title: "JavaScript: Trail Snack Helper",
    language: "JavaScript",
    industry: "Browsers and apps",
    explainQuestionId: "5b.js.q2",
    required: true,
    starter: JAVASCRIPT_STARTER,
    buggy: JAVASCRIPT_BUGGY,
    samples: [
      "1 mile is a short hike: water and a granola bar.",
      "2 miles and 5 miles are a medium hike.",
      "6 miles is a long hike: extra water, lunch, and a salty snack.",
      "A blank answer asks for a number of miles.",
      "Roll-call challenge after both fixes: expected 8 and came 8 prints that the patrol is full. Before the fixes, expected stays text, so a comparison can go the wrong way, and the second test repeats the first so a full patrol is never labeled full.",
    ],
  },
  {
    kind: "lua",
    id: "lua",
    storageLab: "lua",
    localKey: "lua",
    req: "5c",
    title: "Lua: Lantern Check",
    language: "Lua",
    industry: "Games, including Roblox",
    explainQuestionId: "5c.lua.q2",
    required: true,
    starter: LUA_STARTER,
    buggy: LUA_BUGGY,
    samples: [
      "2 hours and 10% battery: use the lantern only for the walk to the tent.",
      "4 hours and 40% battery: save the lantern and use a flashlight for chores.",
      "2 hours and 80% battery: the battery looks fine.",
      "A word instead of a number asks for numbers.",
      "Snack challenge after both fixes: 6 snacks and 6 hungry Scouts prints exactly enough. Before the fixes, snacks stays text, and the second test repeats the first so an exact match is never labeled exactly enough.",
    ],
  },
];

export const OPTIONAL_LABS: [WebLabMeta, SqlLabMeta] = [
  {
    kind: "web",
    id: "web",
    storageLab: null,
    localKey: "web-optional",
    req: "extra",
    title: "Web: Temperature Message Page",
    language: "HTML, CSS, and JavaScript",
    industry: "Web pages",
    explainQuestionId: null,
    required: false,
    starter: WEB_STARTER,
    buggy: WEB_BUGGY,
    samples: [
      "32°F shows 0°C and a cold-weather message.",
      "68°F shows 20°C and a mild-day message.",
      "95°F shows 35°C and a hot-day message.",
      "An empty box asks for a number instead of converting.",
      "Traffic-light challenge: red should say Stop, yellow Slow down, and green Go. The planted bugs assign with a single = and look up an element id that is not on the page, so the message does not change.",
    ],
  },
  {
    kind: "sql",
    id: "sql",
    storageLab: null,
    localKey: "sql-optional",
    req: "extra",
    title: "SQL: Who still owes dues?",
    language: "SQL",
    industry: "Databases and websites",
    explainQuestionId: null,
    required: false,
    starter: DUES_STARTER_SQL,
    buggy: BADGES_BUGGY_SQL,
    seedSql: TROOP_SEED_SQL,
    samples: [
      "Blair, Drew, Gray, and Indy have status Owes. Drew's balance is 10, Blair's is 5, and Gray and Indy each owe 2.",
      "Alex, Casey, Eden, Finley, Harper, and Jules are Paid up. Eden's balance is -5 because 15 was paid on a 10 due.",
      "Badges challenge, after the fixes: Owls 7, Foxes 6, Eagles 5. Finley has no completed badge, so Eagles counts only Drew and Eden. The planted bugs use a column named scout_id on scouts (the key is id) and SUM the badge ids instead of counting rows.",
    ],
  },
];

export const LABS: LabMeta[] = [...REQUIREMENT_LABS, ...OPTIONAL_LABS];

export function storageLabFor(id: LabId): StorageLab {
  const lab = LABS.find((item) => item.id === id);
  if (!lab?.storageLab) throw new Error(`Lab ${id} does not use a database slot`);
  return lab.storageLab;
}

export function labById(id: LabId): LabMeta {
  const lab = LABS.find((item) => item.id === id);
  if (!lab) throw new Error(`Unknown lab ${id}`);
  return lab;
}

export function labByStorage(storageLab: StorageLab): LabMeta | undefined {
  return REQUIREMENT_LABS.find((item) => item.storageLab === storageLab);
}

export function parseWebDraft(code: string | null | undefined): WebFiles | null {
  if (!code) return null;
  try {
    const value: unknown = JSON.parse(code);
    if (!value || typeof value !== "object") return null;
    const record = value as Record<string, unknown>;
    const html = record["html"];
    const css = record["css"];
    const js = record["js"];
    if (typeof html !== "string" || typeof css !== "string" || typeof js !== "string") return null;
    return { html, css, js };
  } catch {
    return null;
  }
}

export function serializeWebDraft(files: WebFiles): string {
  return JSON.stringify(files);
}

export function isLegacyWebDraft(code: string | null | undefined): boolean {
  return !!code?.trim() && parseWebDraft(code) === null;
}

export function looksLikeSqlDraft(code: string | null | undefined): boolean {
  if (!code?.trim()) return false;
  const text = code.trim();
  if (/\blocal\b/.test(text) && /\bfunction\b/.test(text) && !/\bselect\b/i.test(text))
    return false;
  return /\b(SELECT|INSERT|UPDATE|DELETE|CREATE|WITH)\b/i.test(text);
}

export function looksLikeJavaScriptDraft(code: string | null | undefined): boolean {
  if (!code?.trim()) return false;
  if (parseWebDraft(code)) return false;
  return /\b(const|let|function|console\.log|input\s*\()/.test(code);
}

/** Counselor report text. Older web or SQL drafts are labeled and left unchanged. */
export function formatStoredDraft(id: LabId, code: string | null | undefined): string {
  if (!code?.trim()) return "(no draft saved)";
  if (id === "web") {
    const files = parseWebDraft(code);
    if (!files) {
      return `Earlier Scratch draft (kept as saved; not opened as a web page):\n\n${code}`;
    }
    return `HTML\n${files.html}\n\nCSS\n${files.css}\n\nJavaScript\n${files.js}`;
  }
  if (id === "javascript" && parseWebDraft(code)) {
    return `Earlier web-page draft (kept as saved; not opened as standalone JavaScript):\n\n${formatStoredDraft("web", code)}`;
  }
  if (id === "javascript" && isLegacyWebDraft(code) && !looksLikeJavaScriptDraft(code)) {
    return `Earlier Scratch or web draft (kept as saved):\n\n${code}`;
  }
  if (id === "lua" && looksLikeSqlDraft(code)) {
    return `Earlier SQL draft (kept as saved; not opened as Lua):\n\n${code}`;
  }
  if (id === "sql" && !looksLikeSqlDraft(code) && /\blocal\b|\bfunction\b/.test(code)) {
    return `Earlier Lua draft (kept as saved; not opened as SQL):\n\n${code}`;
  }
  return code;
}

export const AI_LAB_NOTE =
  "If you used an AI chatbot, that's OK only if you understand the program well enough to modify it, debug it, demonstrate it, and explain it.";

export const LAB_NOTES_PROMPT =
  "Plan and debug notes. Plan: requirements and pseudocode (input, decisions, output). Debug: what I expected / what happened / what I changed / did it work?";
