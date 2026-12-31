import { describe, expect, test } from "vitest";
import { checkAnswer, matchedAnswer } from "./check";
import type { Subject } from "./schema";

const isRight = (subject: Subject, typed: string, answer: string) =>
  checkAnswer(subject, typed, [answer]).correct;

describe("all subjects", () => {
  test("ignores capitals, extra spaces and punctuation", () => {
    expect(isRight("french", "  JE   suis étudiant! ", "Je suis étudiant.")).toBe(true);
  });

  test("an empty answer is wrong", () => {
    expect(isRight("french", " ?! ", "un")).toBe(false);
  });

  test("accepts any of the listed answers", () => {
    expect(checkAnswer("hindi", "vah", ["yah", "vah"]).correct).toBe(true);
  });
});

describe("the spelling to show", () => {
  const accepted = ["digitalWrite(13, LOW);", "digitalWrite(LED_BUILTIN, LOW);"];

  test("is the accepted answer that was matched, not always the first", () => {
    expect(matchedAnswer("arduino", "digitalwrite(led_builtin, low)", accepted)).toBe(accepted[1]);
    expect(matchedAnswer("arduino", "digitalwrite(13, low)", accepted)).toBe(accepted[0]);
  });

  test("is undefined when nothing matches", () => {
    expect(matchedAnswer("arduino", "delay(5)", accepted)).toBeUndefined();
  });
});

describe("French", () => {
  test("missing accents are right, but the spelling is shown", () => {
    expect(checkAnswer("french", "etre", ["être"])).toEqual({ correct: true, showSpelling: true });
  });

  test("the exact spelling needs no correction", () => {
    expect(checkAnswer("french", "Être", ["être"])).toEqual({ correct: true, showSpelling: false });
  });

  test("the same accent typed as two characters is still exact", () => {
    const twoCharacters = "être".normalize("NFD");
    expect(checkAnswer("french", twoCharacters, ["être"]).showSpelling).toBe(false);
  });

  test("a wrong or missing article is wrong", () => {
    expect(isRight("french", "une pomme", "une pomme")).toBe(true);
    expect(isRight("french", "un pomme", "une pomme")).toBe(false);
    expect(isRight("french", "pomme", "une pomme")).toBe(false);
  });

  test("curly and straight apostrophes match", () => {
    expect(isRight("french", "j’ai", "j'ai")).toBe(true);
  });
});

describe("Hindi", () => {
  test.each([
    ["naam", "nam"],
    ["meree", "meri"],
    ["hoon", "hun"],
    ["woh", "voh"],
    ["yeh", "yah"],
    ["ye", "yah"],
    ["vo", "vah"],
    ["wo", "vah"],
    ["voh", "vah"],
    ["nahi", "nahin"],
    ["nahee", "nahin"],
    ["hu", "hoon"],
    ["pe", "par"],
    ["mai", "main"],
    ["me", "mein"],
    ["aap ka", "aapka"],
    ["aap ki", "aapki"],
  ])("%s and %s are the same word", (a, b) => {
    expect(isRight("hindi", a, b)).toBe(true);
    expect(isRight("hindi", b, a)).toBe(true);
  });

  test("a common spelling needs no correction", () => {
    expect(checkAnswer("hindi", "wo", ["vah"])).toEqual({ correct: true, showSpelling: false });
  });

  test.each([
    ["mai Sam hu", "Main Sam hoon."],
    ["kitab mez pe hai", "Kitaab mez par hai."],
    ["chabi kamre me hai", "Chaabi kamre mein hai."],
    ["aap ka naam kya hai", "Aapka naam kya hai?"],
  ])("accepts the sentence %s", (typed, answer) => {
    expect(isRight("hindi", typed, answer)).toBe(true);
  });

  test("aap kahaan is not joined like aap ka", () => {
    expect(isRight("hindi", "aapkahaan se hain", "Aap kahaan se hain?")).toBe(false);
  });

  test.each([
    ["mai", "mein"],
    ["me", "main"],
    ["ghar main", "ghar mein"],
    ["ho", "hoon"],
  ])("%s is not %s", (typed, answer) => {
    expect(isRight("hindi", typed, answer)).toBe(false);
  });

  test("main (I) and mein (in) stay different", () => {
    expect(isRight("hindi", "main", "mein")).toBe(false);
    expect(isRight("hindi", "mein", "main")).toBe(false);
  });

  test("hai and hain stay different", () => {
    expect(isRight("hindi", "hai", "hain")).toBe(false);
  });
});

describe("Arduino", () => {
  test("ignores spacing, capitals and the last semicolon", () => {
    expect(isRight("arduino", "digitalwrite( 13,HIGH )", "digitalWrite(13, HIGH);")).toBe(true);
    expect(isRight("arduino", "x=5", "x = 5;")).toBe(true);
  });

  test.each([
    ["capitals", "digitalwrite(13, HIGH);"],
    ["brackets", "digitalWrite 13, HIGH;"],
    ["commas", "digitalWrite(13 HIGH);"],
  ])("different %s are right, but the spelling is shown", (_name, typed) => {
    const result = checkAnswer("arduino", typed, ["digitalWrite(13, HIGH);"]);
    expect(result).toEqual({ correct: true, showSpelling: true });
  });

  test("spaces and the last semicolon need no correction", () => {
    const result = checkAnswer("arduino", " digitalWrite( 13,HIGH ) ", ["digitalWrite(13, HIGH);"]);
    expect(result).toEqual({ correct: true, showSpelling: false });
  });

  test.each([
    ["INPUT PULLUP", "INPUT_PULLUP"],
    ["x == 5", "x != 5"],
    ["-1", "1"],
    ["digitalWrite(13, LOW)", "digitalWrite(13, HIGH)"],
  ])("%s is not %s", (typed, answer) => {
    expect(isRight("arduino", typed, answer)).toBe(false);
  });
});
