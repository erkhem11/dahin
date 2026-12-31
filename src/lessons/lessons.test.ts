import { describe, expect, test } from "vitest";
import { lessons } from ".";
import { checkAnswer } from "../lib/check";
import { answerText, checkQuestion } from "../lib/question";
import { lessonQuestions, reviewQuestions } from "../lib/words";

test("all nine lessons load", () => {
  expect(lessons.map((lesson) => lesson.id).sort()).toEqual([
    "arduino-1", "arduino-2", "arduino-3",
    "french-1", "french-2", "french-3",
    "hindi-1", "hindi-2", "hindi-3",
  ]);
});

describe.each(lessons)("$id", (lesson) => {
  const words = lesson.pages.flatMap((page) => page.words);

  test("every main answer is accepted without a correction", () => {
    for (const page of lesson.pages) {
      for (const question of [...lessonQuestions(lesson, page), ...reviewQuestions(lesson.subject, page)]) {
        const result = checkQuestion(lesson.subject, question, answerText(question));
        expect(result, question.id).toEqual({ correct: true, showSpelling: false });
      }
    }
  });

  test("no two words count as the same answer", () => {
    for (const word of words) {
      for (const other of words.filter((each) => each !== word)) {
        for (const typed of [word.term, ...word.alsoAccept]) {
          const result = checkAnswer(lesson.subject, typed, [other.term, ...other.alsoAccept]);
          expect(result.correct, `${typed} / ${other.term}`).toBe(false);
        }
      }
    }
  });

  test("no two words have the same meaning", () => {
    expect(new Set(words.map((word) => word.meaning)).size).toBe(words.length);
  });
});
