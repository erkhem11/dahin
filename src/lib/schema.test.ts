import { describe, expect, test } from "vitest";
import { readLesson } from "./schema";

const choice = {
  id: "led-mode",
  kind: "choice",
  prompt: "Which pin mode lights an LED?",
  options: ["INPUT", "OUTPUT"],
  answer: "OUTPUT",
  explanation: "The board sends power out.",
};
const typed = { id: "pin-high", kind: "type", prompt: "Set pin 13 high", answer: "digitalWrite(13, HIGH)", explanation: "HIGH is on." };
const build = {
  id: "wait",
  kind: "build",
  prompt: "Wait one second",
  tiles: ["delay", "(1000)", "(1)"],
  answer: ["delay", "(1000)"],
  explanation: "delay uses milliseconds.",
};

function lessonWith(question: unknown, page = {}) {
  return {
    id: "arduino-test",
    subject: "arduino",
    title: "Test",
    pages: [{ title: "Page", text: "Some text", questions: [question], ...page }],
  };
}

function errorFor(lesson: unknown): string {
  const result = readLesson(typeof lesson === "string" ? lesson : JSON.stringify(lesson));
  return result.ok ? "no error" : result.error;
}

describe("good lessons", () => {
  test.each([choice, typed, build])("accepts a $kind question", (question) => {
    expect(readLesson(JSON.stringify(lessonWith(question))).ok).toBe(true);
  });

  test("accepts words, tables, examples and code", () => {
    const page = {
      words: [{ id: "delay", term: "delay", meaning: "wait", alsoAccept: ["delay()"] }],
      tables: [{ title: "Levels", headers: ["Name", "LED"], rows: [["HIGH", "on"], ["LOW", "off"]] }],
      examples: [{ text: "delay(500)", meaning: "wait half a second" }],
      code: "delay(500);",
      circuit: "blink",
    };
    const result = readLesson(JSON.stringify(lessonWith(choice, page)));
    expect(result).toMatchObject({ ok: true, lesson: { pages: [page] } });
  });

  test("keeps the code of a question", () => {
    const question = { ...choice, code: "digitalWrite(13, HIGH);" };
    const result = readLesson(JSON.stringify(lessonWith(question)));
    expect(result).toMatchObject({ ok: true, lesson: { pages: [{ questions: [question] }] } });
  });

  test("accepts JSON wrapped in a sentence and a code block", () => {
    const pasted = "Here is it:\n```json\n" + JSON.stringify(lessonWith(choice)) + "\n```\nEnjoy!";
    expect(readLesson(pasted).ok).toBe(true);
  });
});

describe("bad pasted lessons", () => {
  test("text with no lesson", () => {
    expect(errorFor("Sorry, I cannot help.")).toContain("No lesson found");
  });

  test("JSON that was cut off", () => {
    expect(errorFor('{"id": "x", "pages": [{}')).toContain("not valid JSON");
  });

  test("a missing field names the place", () => {
    expect(errorFor(lessonWith(choice, { title: undefined }))).toContain("pages 1 > title");
  });

  test("a choice answer that is not an option", () => {
    const error = errorFor(lessonWith({ ...choice, answer: "HIGH" }));
    expect(error).toBe("pages 1 > questions 1 > answer: must be one of the options");
  });

  test("a build answer that needs a missing tile", () => {
    expect(errorFor(lessonWith({ ...build, tiles: ["delay", "(1)"] }))).toContain("missing from the tiles");
  });

  test("a table row with the wrong number of cells", () => {
    const tables = [{ title: "T", headers: ["A", "B"], rows: [["only one"]] }];
    expect(errorFor(lessonWith(choice, { tables }))).toContain("one cell per header");
  });

  test("an unknown question kind", () => {
    expect(errorFor(lessonWith({ ...choice, kind: "speak" }))).toContain("questions 1 > kind");
  });

  test("a question without an id", () => {
    expect(errorFor(lessonWith({ ...choice, id: undefined }))).toContain("questions 1 > id");
  });

  test("a question id with other characters", () => {
    expect(errorFor(lessonWith({ ...choice, id: "Led mode" }))).toContain("use only a-z, 0-9 and hyphens");
  });

  test("the same question id on two pages", () => {
    const lesson = lessonWith(choice);
    const error = errorFor({ ...lesson, pages: [...lesson.pages, ...lesson.pages] });
    expect(error).toBe('pages 2 > questions 1 > id: "led-mode" is used twice');
  });

  test("a word without an id", () => {
    const words = [{ term: "delay", meaning: "wait" }];
    expect(errorFor(lessonWith(choice, { words }))).toContain("words 1 > id");
  });

  test("the same word id twice", () => {
    const word = { id: "delay", term: "delay", meaning: "wait" };
    const error = errorFor(lessonWith(choice, { words: [word, word] }));
    expect(error).toBe('pages 1 > words 2 > id: "delay" is used twice');
  });

  test("an unknown circuit", () => {
    expect(errorFor(lessonWith(choice, { circuit: "motor" }))).toContain("pages 1 > circuit");
  });

  test("a lesson that is too big", () => {
    expect(errorFor("x".repeat(100_001))).toContain("too long");
  });
});
