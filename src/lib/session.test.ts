import { beforeEach, expect, test, vi } from "vitest";
import { answerCard, startSession } from "./session";
import { grade, type Card } from "./srs";

// A stand-in for grade(), so these tests only check the session. srs.test.ts tests grade().
vi.mock("./srs", () => ({
  grade: vi.fn((card: Card, correct: boolean) => ({ ...card, box: correct ? 2 : 1 })),
}));
beforeEach(() => vi.mocked(grade).mockClear());

const today = "2026-03-10";
const a: Card = { id: "l/a", box: 1, due: today };
const b: Card = { id: "l/b", box: 3, due: today };
const ids = (session: { queue: Card[] }) => session.queue.map((card) => card.id);

test("a right answer removes the card and grades it", () => {
  const step = answerCard(startSession([a, b]), true, today);
  expect(ids(step.session)).toEqual(["l/b"]);
  expect(step.graded).toEqual({ ...a, box: 2 });
  expect(grade).toHaveBeenCalledWith(a, true, today);
});

test("a wrong answer puts the card at the end", () => {
  const step = answerCard(startSession([a, b]), false, today);
  expect(ids(step.session)).toEqual(["l/b", "l/a"]);
});

test("a wrong card comes back until it is right, but is graded only once", () => {
  const first = answerCard(startSession([a]), false, today);
  const second = answerCard(first.session, false, today);
  const third = answerCard(second.session, true, today);

  expect(ids(second.session)).toEqual(["l/a"]);
  expect(third.session.queue).toEqual([]);
  expect([second.graded, third.graded]).toEqual([null, null]);
  expect(grade).toHaveBeenCalledTimes(1);
});

test("Count it as right replaces a wrong first answer, using the original box", () => {
  const before = startSession([b, a]);
  answerCard(before, false, today);
  const overruled = answerCard(before, true, today);

  expect(ids(overruled.session)).toEqual(["l/a"]);
  expect(grade).toHaveBeenLastCalledWith(b, true, today);
});

test("Count it as right on a repeat removes the card but does not grade it", () => {
  const repeat = answerCard(startSession([a]), false, today).session;
  answerCard(repeat, false, today);
  const overruled = answerCard(repeat, true, today);

  expect(overruled.session.queue).toEqual([]);
  expect(overruled.graded).toBeNull();
});

test("an empty session stays empty", () => {
  expect(answerCard(startSession([]), true, today).graded).toBeNull();
});
