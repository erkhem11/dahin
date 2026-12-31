import type { Subject } from "./schema";

export type CheckResult = {
  correct: boolean;
  showSpelling: boolean; // right, but the accents were missing or different
};

export function checkAnswer(subject: Subject, typed: string, accepted: string[]): CheckResult {
  const simplify = simplifiers[subject];
  const answer = simplify(typed);
  const matches = accepted.filter((option) => simplify(option) === answer);
  const correct = answer !== "" && matches.length > 0;

  const exact = matches.some((option) => tidy(option) === tidy(typed));
  return { correct, showSpelling: correct && subject === "french" && !exact };
}

const simplifiers: Record<Subject, (text: string) => string> = {
  arduino: simplifyArduino,
  french: simplifyFrench,
  hindi: simplifyHindi,
};

// Ignore capitals, punctuation and extra spaces.
function tidy(text: string): string {
  return squeeze(text.normalize("NFC").toLowerCase().replace(/[\p{P}`´]/gu, " "));
}

function squeeze(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function simplifyFrench(text: string): string {
  return tidy(text)
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

// In code, signs like _ - ! < = change the meaning, so only separators are ignored.
function simplifyArduino(text: string): string {
  const code = text
    .toLowerCase()
    .replace(/[(){}[\];,:"'`“”‘’]/g, " ")
    .replace(/[.?]+\s*$/, "")
    .replace(/\s*([-+*/%=<>!&|]+)\s*/g, "$1");
  return squeeze(code);
}

const HINDI_WORDS: Record<string, string> = { yeh: "yah", voh: "vah", nahi: "nahin" };

function simplifyHindi(text: string): string {
  return tidy(text).split(" ").map(simplifyHindiWord).join(" ");
}

// "main" and "mein" stay different because no rule here touches "ai" or "ei".
function simplifyHindiWord(word: string): string {
  const simple = word
    .replace(/aa/g, "a")
    .replace(/ee/g, "i")
    .replace(/oo/g, "u")
    .replace(/w/g, "v");
  return HINDI_WORDS[simple] ?? simple;
}
