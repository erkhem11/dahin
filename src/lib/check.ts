import type { Subject } from "./schema";

export type CheckResult = {
  correct: boolean;
  showSpelling: boolean; // right, but not written exactly like the answer
};

export function checkAnswer(subject: Subject, typed: string, accepted: string[]): CheckResult {
  const simplify = simplifiers[subject];
  const answer = simplify(typed);
  const matches = accepted.filter((option) => simplify(option) === answer);
  const correct = answer !== "" && matches.length > 0;

  const exact = matches.some((option) => exactForm[subject](option) === exactForm[subject](typed));
  return { correct, showSpelling: correct && !exact };
}

// The accepted answer that the typed text matched, to show its correct spelling.
export function matchedAnswer(subject: Subject, typed: string, accepted: string[]): string | undefined {
  const simplify = simplifiers[subject];
  return accepted.find((option) => simplify(option) === simplify(typed));
}

const simplifiers: Record<Subject, (text: string) => string> = {
  arduino: simplifyArduino,
  french: simplifyFrench,
  hindi: simplifyHindi,
};

// If these differ, the answer is still right, but the app shows the correct spelling.
const exactForm: Record<Subject, (text: string) => string> = {
  arduino: (text) => text.replace(/\s/g, "").replace(/;$/, ""),
  french: tidy,
  hindi: simplifyHindi, // every accepted Hindi spelling is fine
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

const HINDI_WORDS: Record<string, string> = {
  yeh: "yah",
  ye: "yah",
  voh: "vah",
  vo: "vah", // also "wo", because w becomes v first
  nahi: "nahin",
  hu: "hun", // "hoon" becomes "hun" first
  pe: "par",
  mai: "main",
  me: "mein",
};

function simplifyHindi(text: string): string {
  const words = tidy(text).split(" ").map(simplifyHindiWord).join(" ");
  return words.replace(/\bap (ka|ki)\b/g, "ap$1"); // "aap ka" is also written "aapka"
}

// "main" and "mein" stay different because no rule here turns "ai" into "ei".
function simplifyHindiWord(word: string): string {
  const simple = word
    .replace(/aa/g, "a")
    .replace(/ee/g, "i")
    .replace(/oo/g, "u")
    .replace(/w/g, "v");
  return HINDI_WORDS[simple] ?? simple;
}
