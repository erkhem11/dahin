import { describe, expect, test } from "vitest";
import { BROKEN_KEY, emptyProgress, loadProgress, PROGRESS_KEY, saveProgress, type Progress } from "./store";

function fakeStorage(saved?: string) {
  const items = new Map<string, string>();
  if (saved !== undefined) items.set(PROGRESS_KEY, saved);
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
  };
}

const blocked = () => {
  throw new Error("storage is blocked");
};

const progress: Progress = {
  version: 1,
  finishedLessons: ["french-1"],
  cards: [{ id: "french:un", box: 2, due: "2026-03-13" }],
};

test("loads what was saved", () => {
  const storage = fakeStorage();
  expect(saveProgress(progress, () => storage)).toBe(true);
  expect(loadProgress(() => storage)).toEqual({ progress, problem: "none" });
});

test("starts empty on the first visit", () => {
  expect(loadProgress(() => fakeStorage())).toEqual({ progress: emptyProgress(), problem: "none" });
});

describe("a broken saved file", () => {
  test.each([
    ["text that is not JSON", "{oops"],
    ["the wrong shape", '{"cards": 5}'],
    ["a box that does not exist", JSON.stringify({ ...progress, cards: [{ id: "a", box: 9, due: "2026-03-13" }] })],
    ["an impossible date", JSON.stringify({ ...progress, cards: [{ id: "a", box: 1, due: "2026-02-31" }] })],
  ])("%s: starts empty and keeps a copy", (_name, saved) => {
    const storage = fakeStorage(saved);
    expect(loadProgress(() => storage)).toEqual({ progress: emptyProgress(), problem: "broken" });
    expect(storage.getItem(BROKEN_KEY)).toBe(saved);
  });
});

test("blocked storage does not crash the app", () => {
  expect(loadProgress(blocked)).toEqual({ progress: emptyProgress(), problem: "blocked" });
  expect(saveProgress(progress, blocked)).toBe(false);
});
