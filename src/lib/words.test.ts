import { describe, expect, test } from "vitest";
import type { Lesson, Word } from "./schema";
import { chooseMeaning, lessonQuestions, pageStep, reviewQuestions, typeWord } from "./words";

const word = (id: string, meaning: string): Word => ({ id, term: `${id}!`, meaning, alsoAccept: [] });

function lessonOf(...words: Word[]): Lesson {
  const questions = [{ id: "q", kind: "type" as const, prompt: "?", answer: "x", alsoAccept: [], explanation: "x" }];
  const page = { title: "P", text: "T", words, tables: [], examples: [], questions };
  return { id: "l", subject: "hindi", title: "L", pages: [page] };
}

const options = (lesson: Lesson, chosen: Word) => {
  const question = chooseMeaning(lesson, chosen);
  return question.kind === "choice" ? question.options : [];
};

describe("choosing a meaning", () => {
  const words = [word("a", "one"), word("b", "two"), word("c", "three"), word("d", "four"), word("e", "five")];

  test("offers the right meaning and three others from the lesson", () => {
    const lesson = lessonOf(...words);
    for (const each of words) {
      const shown = options(lesson, each);
      expect(shown).toContain(each.meaning);
      expect(new Set(shown).size).toBe(4);
      expect(words.map((other) => other.meaning)).toEqual(expect.arrayContaining(shown));
    }
  });

  test("never shows the same meaning twice", () => {
    const lesson = lessonOf(word("a", "one"), word("b", "one"), word("c", "two"));
    expect(options(lesson, word("a", "one"))).toEqual(["one", "two"]);
  });
});

describe("typing a word in a review", () => {
  const main: Word = { id: "main", term: "main", meaning: "I", script: "मैं", alsoAccept: ["mai"] };

  test("Hindi asks for Roman letters and keeps the script", () => {
    expect(typeWord("hindi", main)).toMatchObject({
      kind: "type",
      prompt: 'How do you say "I" in Hindi? Use Roman letters.',
      answer: "main",
      alsoAccept: ["mai"],
      script: "मैं",
    });
  });

  test("French asks in French", () => {
    expect(typeWord("french", word("ici", "here")).prompt).toBe('How do you say "here" in French?');
  });
});

test("words come before the page's own questions, with the same ids in lessons and reviews", () => {
  const lesson = lessonOf(word("a", "one"), word("b", "two"));
  const page = lesson.pages[0]!;
  const ids = ["word/a", "word/b", "q"];
  expect(lessonQuestions(lesson, page).map((question) => question.id)).toEqual(ids);
  expect(reviewQuestions("hindi", page).map((question) => question.id)).toEqual(ids);
});

describe("the steps of a lesson page", () => {
  const page = lessonOf(word("a", "one"), word("b", "two")).pages[0]!;

  test("shows the list until you press Test me", () => {
    expect(pageStep(page, false, [])).toBe("list");
  });

  test("tests until every word is answered", () => {
    expect(pageStep(page, true, [])).toBe("test");
    expect(pageStep(page, true, ["word/a"])).toBe("test");
    expect(pageStep(page, true, ["word/b", "word/a"])).toBe("questions");
  });

  test("a page without words starts with its questions", () => {
    expect(pageStep({ ...page, words: [] }, false, [])).toBe("questions");
  });
});
