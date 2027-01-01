import { describe, expect, it } from "vitest";
import { AI_ENABLED } from "@/lib/ai/placeholder";
import { GLOSSARY } from "./reference";
import {
  DIGITAL_SAFETY_VIDEO,
  MODULES,
  activeQuestions,
  moduleStatus,
  type ResponseSnapshot,
} from "./modules";

const m5 = MODULES.find((m) => m.id === "m5")!;
const m6 = MODULES.find((m) => m.id === "m6")!;
const m2 = MODULES.find((m) => m.id === "m2")!;

const approved = (questions: { id: string }[], answer = "answer"): ResponseSnapshot[] =>
  questions.map((q) => ({ question_id: q.id, status: "approved", answer }));

describe("module completion", () => {
  it("has six modules mapped to the 2025 requirements", () => {
    expect(MODULES.map((m) => m.id)).toEqual(["m1", "m2", "m3", "m4", "m5", "m6"]);
    expect(m2.reqs).toEqual(["2"]);
    expect(m2.questions.every((q) => q.req === "2")).toBe(true);
    expect(m5.reqs).toEqual(["5a", "5b", "5c"]);
    expect(m5.signoffs.map((s) => s.id)).toEqual(["5a.demo", "5b.demo", "5c.demo"]);
    expect(m5.questions.map((q) => q.id)).toEqual([
      "5a.q1",
      "5d.q1",
      "5b.js.q1",
      "5b.js.q2",
      "5c.lua.q1",
      "5c.lua.q2",
    ]);
    expect(m5.signoffs.map((s) => s.label).join(" ")).toContain("JavaScript");
    expect(m5.signoffs.map((s) => s.label).join(" ")).toContain("Lua");
    expect(JSON.stringify(m5)).not.toContain("Troop 99");
    expect(m5.lesson.some((card) => card.examples && card.examples.length > 0)).toBe(true);
  });

  it("is NOT complete when all answers are approved but demos are not signed off", () => {
    expect(moduleStatus(m5, approved(m5.questions), new Set())).toBe("submitted");
  });

  it("is complete only with approvals and every counselor sign-off", () => {
    expect(moduleStatus(m5, approved(m5.questions), new Set(m5.signoffs.map((s) => s.id)))).toBe(
      "complete",
    );
  });

  it("returned answers flag needs revision", () => {
    const responses = approved(m5.questions, "x");
    responses[0] = { ...responses[0]!, status: "returned" };
    expect(moduleStatus(m5, responses, new Set())).toBe("needs_revision");
  });

  it("completes requirement 6 from only the chosen option", () => {
    const choice = { question_id: "6.choice", status: "approved" as const, answer: "6a" };
    const sixA = approved(m6.questions.filter((q) => q.option === "6a"));
    const signoffs = new Set(m6.signoffs.map((s) => s.id));
    expect(moduleStatus(m6, [choice, ...sixA], signoffs)).toBe("complete");
    expect(activeQuestions(m6, [choice]).some((q) => q.option === "6b")).toBe(false);
  });

  it("does not complete requirement 6 from the other option or from no choice", () => {
    const sixB = approved(m6.questions.filter((q) => q.option === "6b"));
    const signoffs = new Set(m6.signoffs.map((s) => s.id));
    expect(
      moduleStatus(
        m6,
        [{ question_id: "6.choice", status: "approved", answer: "6a" }, ...sixB],
        signoffs,
      ),
    ).toBe("in_progress");
    expect(moduleStatus(m6, [], signoffs)).toBe("not_started");
    expect(
      moduleStatus(
        m6,
        [{ question_id: "6.choice", status: "approved", answer: "career" }],
        signoffs,
      ),
    ).toBe("in_progress");
  });

  it("ignores a returned answer on the option the Scout did not choose", () => {
    const responses: ResponseSnapshot[] = [
      { question_id: "6.choice", status: "approved", answer: "6b" },
      ...approved(m6.questions.filter((q) => q.option === "6b")),
      { question_id: "6.q4", status: "returned", answer: "old career note" },
    ];
    expect(moduleStatus(m6, responses, new Set(m6.signoffs.map((s) => s.id)))).toBe("complete");
  });
});

describe("curriculum boundaries", () => {
  const text = JSON.stringify(MODULES);

  it("keeps the official video and the pamphlet safety facts", () => {
    expect(text).toContain(DIGITAL_SAFETY_VIDEO);
    expect(text).toContain("Carpal tunnel");
    expect(text).toContain("Epicondylitis");
    expect(text).toContain("does not add a Cyber Chip");
    expect(text).not.toContain("20-20-20");
  });

  it("drops milestones and languages that are outside the pamphlet", () => {
    expect(text).toContain("Jacquard");
    expect(text).toContain("von Neumann");
    expect(text).not.toContain("Ada Lovelace");
    expect(text).not.toContain("Grace Hopper");
    expect(text).not.toContain("Kotlin");
    expect(text).toContain("Lua");
    expect(text).toContain("three different languages with counselor approval");
    expect(text).not.toContain("Scratch:");
  });

  it("leaves AI conversations disabled", () => {
    expect(AI_ENABLED).toBe(false);
  });

  it("lists every pamphlet glossary term", () => {
    expect(GLOSSARY.map((entry) => entry.term)).toEqual([
      "binary code",
      "bit",
      "byte",
      "client",
      "coding",
      "commercial software",
      "compiled programming language",
      "compiler",
      "development environment",
      "embedded processor",
      "ergonomics",
      "flowchart",
      "macro",
      "malware",
      "operating system",
      "portability",
      "program",
      "programming language",
      "protocol",
      "pseudocode",
      "source code",
      "state diagram",
      "structured programming",
      "subroutine",
      "trojan",
      "workstation",
      "worm",
    ]);
  });
});
