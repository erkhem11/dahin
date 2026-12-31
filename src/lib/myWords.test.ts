import { describe, expect, test } from "vitest";
import { lessons } from "../lessons";
import { buildLibrary } from "./library";
import { addWord, deleteWord, editWord, findDuplicate, readDraft } from "./myWords";
import { dueCards, findQuestion, finishLesson, replaceCard } from "./progress";
import { lessonSchema } from "./schema";
import { emptyProgress } from "./store";

const today = "2026-12-31";
const cat = { subject: "french" as const, term: "le chat", meaning: "the cat" };
const water = { subject: "hindi" as const, term: "paani", meaning: "water", script: "पानी" };
const withCat = addWord(emptyProgress(), cat, today);

test("a new word starts in box 1 and is reviewed by typing", () => {
  expect(withCat.cards).toEqual([{ id: "my:1", box: 1, due: "2027-01-01" }]);
  expect(dueCards(withCat, lessons, "2027-01-01")).toHaveLength(1);
  expect(findQuestion(lessons, "my:1", withCat.myWords)).toMatchObject({
    subject: "french",
    question: { kind: "type", prompt: 'How do you say "the cat" in French?', answer: "le chat" },
  });
});

test("editing keeps the box and the date", () => {
  const card = { id: "my:1", box: 4 as const, due: "2027-01-20" };
  const edited = editWord(replaceCard(withCat, card), "my:1", { ...cat, meaning: "a cat" });
  expect(edited.cards).toEqual([card]);
  expect(edited.myWords).toEqual([{ ...cat, id: "my:1", meaning: "a cat" }]);
});

test("deleting removes the word and its card only", () => {
  const both = addWord(withCat, water, today);
  const left = deleteWord(both, "my:1");
  expect(left.myWords.map((word) => word.term)).toEqual(["paani"]);
  expect(left.cards.map((card) => card.id)).toEqual(["my:2"]);
  expect(addWord(left, cat, today).myWords.map((word) => word.id)).toEqual(["my:2", "my:3"]);
});

test("a lesson can never have an id that clashes with my words", () => {
  const lesson = lessons[0]!;
  expect(lessonSchema.safeParse({ ...lesson, id: "my" }).success).toBe(true);
  expect(lessonSchema.safeParse({ ...lesson, id: "my:1" }).success).toBe(false);
  const ids = finishLesson(withCat, { ...lesson, id: "my" }, today).cards.map((card) => card.id);
  expect(new Set(ids).size).toBe(ids.length);
});

describe("reading the form", () => {
  test("trims the text and leaves out an empty script", () => {
    const result = readDraft({ subject: "french", term: " le chat ", meaning: "the cat", script: " " });
    expect(result).toEqual({ ok: true, word: cat });
  });

  test.each([
    ["an empty word", { term: " " }, "term"],
    ["an empty meaning", { meaning: "" }, "meaning"],
    ["only punctuation", { term: "?!" }, "needs letters"],
    ["a very long word", { term: "a".repeat(201) }, "too long"],
  ])("refuses %s", (_name, change, message) => {
    const result = readDraft({ subject: "french", term: "a", meaning: "b", script: "", ...change });
    expect(result.ok ? "" : result.error).toContain(message);
  });
});

describe("duplicates", () => {
  const french2 = lessons.find((lesson) => lesson.id === "french-2")!;
  const progress = finishLesson(addWord(withCat, water, today), french2, today);
  const { words } = buildLibrary(progress, lessons);

  test("finds my own words and lesson words, with other spellings", () => {
    expect(findDuplicate(words, { ...cat, term: "Le Chat" })?.id).toBe("my:1");
    expect(findDuplicate(words, { ...water, term: "pani" })?.id).toBe("my:2");
    expect(findDuplicate(words, { ...cat, term: "la clef" })?.from).toBe("The, a and some");
  });

  test("ignores the word being edited and other subjects", () => {
    expect(findDuplicate(words, cat, "my:1")).toBeUndefined();
    expect(findDuplicate(words, { ...water, term: "le chat" })).toBeUndefined();
  });
});
