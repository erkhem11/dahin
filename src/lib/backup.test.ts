import { expect, test } from "vitest";
import { lessons } from "../lessons";
import { describeProgress, readBackup, writeBackup } from "./backup";
import { addWord } from "./myWords";
import { finishLesson } from "./progress";
import savedByStage3 from "./saved-by-stage-3.json?raw";
import { emptyProgress } from "./store";

const word = { subject: "hindi" as const, term: "paani", meaning: "water", script: "पानी" };
const progress = addWord(finishLesson(emptyProgress(), lessons[0]!, "2026-12-31"), word, "2026-12-31");

test("a backup reads back exactly", () => {
  expect(readBackup(writeBackup(progress), lessons)).toEqual({ ok: true, progress });
});

test("a backup from Stage 3 still works", () => {
  expect(readBackup(savedByStage3, lessons).ok).toBe(true);
});

test.each([
  ["nothing", " "],
  ["other text", "hello"],
  ["a backup that was cut off", writeBackup(progress).slice(0, -20)],
  ["the wrong shape", '{"cards": []}'],
  ["one bad card", writeBackup({ ...progress, cards: [{ id: "a", box: 9 as 1, due: "2026-12-31" }] })],
  ["a bad lesson", JSON.stringify({ ...progress, myLessons: [{ id: "x" }] })],
  ["too much text", " ".repeat(4_000_001) + "x"],
])("refuses %s", (_name, text) => {
  expect(readBackup(text, lessons).ok).toBe(false);
});

test("refuses a backup whose own lesson has the id of a built-in lesson", () => {
  const mine = { ...lessons[0]!, title: "My copy" };
  const result = readBackup(writeBackup({ ...progress, myLessons: [mine] }), lessons);
  expect(result.ok ? "" : result.error).toBe(
    `Your lesson "My copy" in this backup has the id "${mine.id}", which a built-in lesson already uses.`,
  );

  const renamed = writeBackup({ ...progress, myLessons: [{ ...mine, id: "my-copy" }] });
  expect(readBackup(renamed, lessons).ok).toBe(true);
});

test("describes what is inside", () => {
  expect(describeProgress(progress)).toEqual([
    "Review cards: 10",
    "Finished lessons: 1",
    "My words: 1",
    "My lessons: 0",
  ]);
});
