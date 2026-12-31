import { expect, test } from "vitest";
import { lessons } from "../lessons";
import { buildLibrary, searchLibrary } from "./library";
import { addWord } from "./myWords";
import { finishLesson } from "./progress";
import { emptyProgress } from "./store";

const today = "2026-12-31";
const finish = (progress: ReturnType<typeof emptyProgress>, id: string) =>
  finishLesson(progress, lessons.find((lesson) => lesson.id === id)!, today);

let progress = finish(finish(emptyProgress(), "french-1"), "hindi-1");
progress = addWord(progress, { subject: "french", term: "le café", meaning: "the coffee" }, today);
const library = buildLibrary(progress, lessons);
const terms = (query: string, subject: "all" | "french" | "hindi" = "all") =>
  searchLibrary(library, query, subject).words.map((word) => word.term);

test("has only finished lessons and my words", () => {
  expect(new Set(library.words.map((word) => word.from))).toEqual(new Set(["My words", "Say who you are"]));
  expect(library.tables.map((entry) => entry.table.title)).toEqual(["être (to be)", "to be, right now"]);
  expect(buildLibrary(emptyProgress(), lessons)).toEqual({ words: [], tables: [] });
});

test("search ignores accents and capitals, in the query and in the words", () => {
  expect(terms("CAFE")).toEqual(["le café"]);
  expect(terms("êtes")).toEqual(["vous êtes"]);
  expect(terms("fatigué")).toEqual(["fatigué"]);
  expect(terms("etes")).toEqual(["vous êtes"]);
});

test("searches meanings and Hindi script", () => {
  expect(terms("coffee")).toEqual(["le café"]);
  expect(terms("मैं")).toEqual(["main"]);
});

test("filters by subject", () => {
  expect(terms("", "hindi")).toContain("main");
  expect(terms("", "hindi")).not.toContain("je suis");
  expect(terms("", "all").length).toBe(library.words.length);
});

test("finds a table by the text in its cells", () => {
  const titles = searchLibrary(library, "sommes", "all").tables.map((entry) => entry.table.title);
  expect(titles).toEqual(["être (to be)"]);
});

test("nothing found is empty", () => {
  expect(searchLibrary(library, "zzz", "all")).toEqual({ words: [], tables: [] });
});
