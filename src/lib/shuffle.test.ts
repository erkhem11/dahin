import { expect, test } from "vitest";
import { shuffle } from "./shuffle";

test("keeps every item and does not change the old list", () => {
  const items = ["a", "b", "c", "d"];
  expect(shuffle(items).sort()).toEqual(["a", "b", "c", "d"]);
  expect(items).toEqual(["a", "b", "c", "d"]);
});

test("the order depends on the random numbers", () => {
  expect(shuffle(["a", "b", "c"], () => 0)).toEqual(["b", "c", "a"]);
  expect(shuffle(["a", "b", "c"], () => 0.99)).toEqual(["a", "b", "c"]);
});

test("every item can land in every place", () => {
  const places = new Set(Array.from({ length: 300 }, () => shuffle(["a", "b", "c"]).indexOf("a")));
  expect(places.size).toBe(3);
});

test("short lists are fine", () => {
  expect(shuffle([])).toEqual([]);
  expect(shuffle(["a"])).toEqual(["a"]);
});
