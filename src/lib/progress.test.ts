import { expect, test } from "vitest";
import { lessons } from "../lessons";
import type { Lesson } from "./schema";
import { countBoxes, dueCards, findQuestion, finishLesson, replaceCard } from "./progress";
import { emptyProgress } from "./store";

const today = "2026-12-31";
const arduino = lessons.find((lesson) => lesson.id === "arduino-1") as Lesson;

test("the built-in lessons are valid and have different ids", () => {
  expect(arduino.title).toBe("Blink an LED");
  expect(new Set(lessons.map((lesson) => lesson.id)).size).toBe(lessons.length);
});

test("finishing a lesson puts every question in box 1, due tomorrow", () => {
  const progress = finishLesson(emptyProgress(), arduino, today);
  expect(progress.finishedLessons).toEqual(["arduino-1"]);
  expect(progress.cards).toHaveLength(9);
  expect(progress.cards[0]).toEqual({ id: "arduino-1/high-voltage", box: 1, due: "2027-01-01" });
});

test("repeating a lesson does not reset its cards", () => {
  const finished = finishLesson(emptyProgress(), arduino, today);
  const reviewed = replaceCard(finished, { id: "arduino-1/pin-mode", box: 4, due: "2027-01-20" });
  expect(finishLesson(reviewed, arduino, "2027-01-05")).toEqual(reviewed);
});

test("words become cards that never clash with questions", () => {
  const french = lessons.find((lesson) => lesson.id === "french-1") as Lesson;
  const page = french.pages[0]!;
  const word = { ...page.words[0]!, id: "same" };
  const question = { ...page.questions[0]!, id: "same" };
  const lesson = { ...french, pages: [{ ...page, words: [word], questions: [question] }] };

  const ids = finishLesson(emptyProgress(), lesson, today).cards.map((card) => card.id);
  expect(ids).toEqual(["french-1/word/same", "french-1/same"]);
  expect(findQuestion([lesson], "french-1/word/same")?.question.answer).toBe(word.term);
  expect(findQuestion([lesson], "french-1/same")?.question.answer).toBe(question.answer);
});

test("finishing again after the lesson grew adds only the new cards", () => {
  const french = lessons.find((lesson) => lesson.id === "french-1") as Lesson;
  const smaller = { ...french, pages: french.pages.slice(0, 1) };
  const before = finishLesson(emptyProgress(), smaller, today);
  const reviewed = replaceCard(before, { id: "french-1/word/ici", box: 3, due: "2027-01-20" });
  const after = finishLesson(reviewed, french, "2027-01-05");

  expect(after.cards.slice(0, before.cards.length)).toEqual(reviewed.cards);
  const added = after.cards.slice(before.cards.length);
  expect(added.map((card) => card.id)).toContain("french-1/word/aussi");
  expect(added.every((card) => card.box === 1 && card.due === "2027-01-06")).toBe(true);
  expect(after.finishedLessons).toEqual(["french-1"]);
});

test("only due cards with a known question are reviewed", () => {
  const finished = finishLesson(emptyProgress(), arduino, today);
  const later = replaceCard(finished, { id: "arduino-1/pin-mode", box: 2, due: "2027-01-04" });
  const progress = { ...later, cards: [...later.cards, { id: "gone/x", box: 1 as const, due: today }] };

  expect(dueCards(progress, lessons, today)).toEqual([]);
  const ids = dueCards(progress, lessons, "2027-01-01").map((card) => card.id);
  expect(ids).toHaveLength(8);
  expect(ids).not.toContain("arduino-1/pin-mode");
  expect(ids).not.toContain("gone/x");
});

test("counts the cards and the due cards in each box", () => {
  const finished = finishLesson(emptyProgress(), arduino, today);
  const later = replaceCard(finished, { id: "arduino-1/pin-mode", box: 5, due: "2027-01-30" });
  const progress = { ...later, cards: [...later.cards, { id: "gone/x", box: 2 as const, due: today }] };

  const boxes = countBoxes(progress, lessons, "2027-01-01");
  expect(boxes).toEqual([
    { box: 1, cards: 8, due: 8 },
    { box: 2, cards: 0, due: 0 },
    { box: 3, cards: 0, due: 0 },
    { box: 4, cards: 0, due: 0 },
    { box: 5, cards: 1, due: 0 },
  ]);
  const totalDue = boxes.reduce((sum, each) => sum + each.due, 0);
  expect(totalDue).toBe(dueCards(progress, lessons, "2027-01-01").length);
});

test("finds a question by its card id", () => {
  expect(findQuestion(lessons, "arduino-1/pin-mode")?.question.id).toBe("pin-mode");
  expect(findQuestion(lessons, "arduino-1/nope")).toBeNull();
});
