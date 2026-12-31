import { describe, expect, test } from "vitest";
import { lessons } from "../lessons";
import { addLesson, checkNewLesson, deleteLesson } from "./myLessons";
import { allLessons, finishLesson } from "./progress";
import { EXAMPLE_LESSON, lessonPrompt, newLessonId } from "./prompt";
import { readLesson, type Lesson } from "./schema";
import { emptyProgress, loadProgress, MAX_MY_LESSONS } from "./store";

const today = "2026-12-31";
const pasted = JSON.stringify(EXAMPLE_LESSON);
const errorOf = (result: ReturnType<typeof checkNewLesson>) => (result.ok ? "no error" : result.error);

function readExample(): Lesson {
  const result = readLesson(pasted);
  if (!result.ok) throw new Error(result.error);
  return result.lesson;
}
const example = readExample();

describe("the prompt", () => {
  const prompt = lessonPrompt("arduino", " a night light ", "arduino-a-night-light");

  test("contains an example that the app accepts", () => {
    const sent = prompt.slice(prompt.indexOf("EXAMPLE"));
    expect(readLesson(sent)).toEqual({ ok: true, lesson: example });
    expect(checkNewLesson(sent, emptyProgress(), lessons).ok).toBe(true);
  });

  test("the example shows all three kinds of question", () => {
    const kinds = example.pages.flatMap((page) => page.questions.map((question) => question.kind));
    expect(kinds.sort()).toEqual(["build", "choice", "type"]);
  });

  test("has the topic, the id and the rules", () => {
    for (const part of [
      "Topic: a night light\n",
      '"arduino-a-night-light"',
      "simple English",
      "2 to 4 pages",
      "No speaking",
      "sure are correct",
      "5V parts",
      "Never use mains power",
    ]) {
      expect(prompt).toContain(part);
    }
  });

  test("only Arduino gets the electricity rules", () => {
    expect(lessonPrompt("french", "food", "french-food")).not.toContain("mains");
  });
});

test("the new id is simple and not used yet", () => {
  expect(newLessonId("french", "La météo!", [])).toBe("french-la-meteo");
  expect(newLessonId("french", "La météo", ["french-la-meteo", "french-la-meteo-2"])).toBe("french-la-meteo-3");
  expect(newLessonId("hindi", "खाना", [])).toBe("hindi-lesson");
});

describe("checking a pasted lesson", () => {
  test("refuses an id that a built-in lesson or my lesson uses", () => {
    const builtInId = JSON.stringify({ ...EXAMPLE_LESSON, id: "french-1" });
    expect(errorOf(checkNewLesson(builtInId, emptyProgress(), lessons))).toContain("already have");

    const progress = addLesson(emptyProgress(), example);
    expect(errorOf(checkNewLesson(pasted, progress, allLessons(lessons, progress)))).toContain("already have");
  });

  test("refuses more lessons than the limit", () => {
    const full = { ...emptyProgress(), myLessons: Array<Lesson>(MAX_MY_LESSONS).fill(example) };
    expect(errorOf(checkNewLesson(pasted, full, lessons))).toContain("Delete one first");
  });

  test("refuses an answer that could never be typed right", () => {
    const [page] = EXAMPLE_LESSON.pages;
    const question = { ...page!.questions[0], answer: ";" };
    const lesson = { ...EXAMPLE_LESSON, pages: [{ ...page, questions: [question] }] };
    expect(errorOf(checkNewLesson(JSON.stringify(lesson), emptyProgress(), lessons))).toContain('";"');
  });
});

test("an added lesson is saved and loaded again", () => {
  const saved = JSON.stringify(addLesson(emptyProgress(), example));
  const storage = { getItem: () => saved, setItem: () => {} };
  expect(loadProgress(() => storage).progress.myLessons).toEqual([example]);
});

test("deleting a lesson removes its cards and nothing else", () => {
  const similar = { ...example, id: "french-example-2" };
  let progress = addLesson(addLesson(emptyProgress(), example), similar);
  progress = finishLesson(finishLesson(progress, example, today), similar, today);
  const left = deleteLesson(progress, example.id);

  expect(left.myLessons).toEqual([similar]);
  expect(left.finishedLessons).toEqual([similar.id]);
  expect(left.cards).toHaveLength(5);
  expect(left.cards.every((card) => card.id.startsWith("french-example-2/"))).toBe(true);
});
