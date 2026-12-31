import { describe, expect, test } from "vitest";
import { addDays, grade, isDue, localDate, newCard, type Box, type Card } from "./srs";

const today = "2026-03-10";
const cardIn = (box: Box): Card => ({ id: "french:un", box, due: today });

describe("dates", () => {
  test("uses the local date just before and just after midnight", () => {
    expect(localDate(new Date(2026, 0, 31, 23, 30))).toBe("2026-01-31");
    expect(localDate(new Date(2026, 1, 1, 0, 30))).toBe("2026-02-01");
  });

  test.each([
    ["2026-01-31", 1, "2026-02-01"],
    ["2026-12-31", 1, "2027-01-01"],
    ["2026-02-28", 1, "2026-03-01"],
    ["2028-02-28", 1, "2028-02-29"],
    ["2026-03-07", 3, "2026-03-10"], // the clocks change on March 8
  ])("%s plus %i days is %s", (date, days, expected) => {
    expect(addDays(date, days)).toBe(expected);
  });
});

test("a new card starts in box 1 and comes back tomorrow", () => {
  expect(newCard("a", today)).toEqual({ id: "a", box: 1, due: "2026-03-11" });
});

test("a card is due on its date and after it, not before", () => {
  const card = cardIn(1);
  expect(isDue(card, "2026-03-09")).toBe(false);
  expect(isDue(card, "2026-03-10")).toBe(true);
  expect(isDue(card, "2026-03-11")).toBe(true);
});

describe("grade", () => {
  test.each<[Box, Box, string]>([
    [1, 2, "2026-03-13"],
    [2, 3, "2026-03-17"],
    [3, 4, "2026-03-24"],
    [4, 5, "2026-04-09"],
  ])("a right answer moves box %i to box %i, due %s", (from, to, due) => {
    expect(grade(cardIn(from), true, today)).toEqual({ id: "french:un", box: to, due });
  });

  test("a right answer in box 5 stays in box 5", () => {
    expect(grade(cardIn(5), true, today)).toEqual({ id: "french:un", box: 5, due: "2026-04-09" });
  });

  test.each<Box>([1, 3, 5])("a wrong answer in box %i goes to box 1, due tomorrow", (box) => {
    expect(grade(cardIn(box), false, today)).toEqual({ id: "french:un", box: 1, due: "2026-03-11" });
  });

  test("works across a month end", () => {
    expect(grade(cardIn(1), true, "2026-01-30").due).toBe("2026-02-02");
  });

  test("works across a year end", () => {
    expect(grade(cardIn(2), true, "2026-12-28").due).toBe("2027-01-04");
  });

  test("a late review counts from today, not from the old due date", () => {
    expect(grade(cardIn(1), true, "2026-03-20").due).toBe("2026-03-23");
  });

  test("does not change the old card", () => {
    const card = cardIn(3);
    grade(card, true, today);
    expect(card).toEqual(cardIn(3));
  });
});
