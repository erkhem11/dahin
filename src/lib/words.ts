import type { Lesson, Page, Question, Subject, Word } from "./schema";

export type ShownQuestion = Question & { script?: string };

const WRONG_OPTIONS = 3;

// In a lesson: choose what each word means, then answer the page's own questions.
export function lessonQuestions(lesson: Lesson, page: Page): Question[] {
  return [...page.words.map((word) => chooseMeaning(lesson, word)), ...page.questions];
}

export type PageStep = "list" | "test" | "questions";

// First the word list, then the word questions without it, then the page's own questions.
export function pageStep(page: Page, testStarted: boolean, answered: string[]): PageStep {
  const wordsDone = page.words.every((word) => answered.includes(wordQuestionId(word)));
  if (wordsDone) return "questions";
  return testStarted ? "test" : "list";
}

// In a review: type each word yourself.
export function reviewQuestions(subject: Subject, page: Page): ShownQuestion[] {
  return [...page.words.map((word) => typeWord(subject, word)), ...page.questions];
}

export function chooseMeaning(lesson: Lesson, word: Word): Question {
  const options = [word.meaning, ...otherMeanings(lesson, word).slice(0, WRONG_OPTIONS)];
  return {
    id: wordQuestionId(word),
    kind: "choice",
    prompt: `What does "${word.term}" mean?`,
    options, // the screen shuffles them
    answer: word.meaning,
    explanation: explain(word),
  };
}

export function typeWord(subject: Subject, word: Word): ShownQuestion {
  return {
    id: wordQuestionId(word),
    kind: "type",
    prompt: typePrompt(subject, word.meaning),
    answer: word.term,
    alsoAccept: word.alsoAccept,
    explanation: explain(word),
    script: word.script,
  };
}

// The meanings of the words that come after this one, then of the ones before it.
function otherMeanings(lesson: Lesson, word: Word): string[] {
  const words = lesson.pages.flatMap((page) => page.words);
  const position = words.findIndex((other) => other.id === word.id);
  const others = [...words.slice(position + 1), ...words.slice(0, position)];
  const meanings = new Set(others.map((other) => other.meaning));
  meanings.delete(word.meaning);
  return [...meanings];
}

function typePrompt(subject: Subject, meaning: string): string {
  if (subject === "french") return `How do you say "${meaning}" in French?`;
  if (subject === "hindi") return `How do you say "${meaning}" in Hindi? Use Roman letters.`;
  return `How do you write "${meaning}" in Arduino code?`;
}

function wordQuestionId(word: Word): string {
  return `word/${word.id}`;
}

function explain(word: Word): string {
  return `"${word.term}" means "${word.meaning}".`;
}
