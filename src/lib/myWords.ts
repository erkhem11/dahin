import { checkAnswer } from "./check";
import type { WordEntry } from "./library";
import { myWordSchema, type MyWord } from "./schema";
import { newCard } from "./srs";
import { MAX_MY_WORDS, type Progress } from "./store";

export type Draft = { subject: MyWord["subject"]; term: string; meaning: string; script: string };
type NewWord = Omit<MyWord, "id">;
export type DraftResult = { ok: true; word: NewWord } | { ok: false; error: string };

export function readDraft(draft: Draft): DraftResult {
  const script = draft.script.trim() || undefined;
  const result = myWordSchema.omit({ id: true }).safeParse({ ...draft, script });
  if (!result.success) {
    const issue = result.error.issues[0];
    return { ok: false, error: `${issue?.path.join(" ")}: ${issue?.message}` };
  }
  // A word like "?!" has nothing left to compare, so it could never be answered.
  const { subject, term } = result.data;
  if (!checkAnswer(subject, term, [term]).correct) return { ok: false, error: "term: needs letters" };
  return { ok: true, word: result.data };
}

// Finds a word that would count as the same answer. ownId is the word being edited.
export function findDuplicate(words: WordEntry[], draft: NewWord, ownId?: string): WordEntry | undefined {
  return words.find(
    (word) =>
      word.id !== ownId &&
      word.subject === draft.subject &&
      checkAnswer(draft.subject, draft.term, [word.term, ...word.alsoAccept]).correct,
  );
}

export function canAddWord(progress: Progress): boolean {
  return progress.myWords.length < MAX_MY_WORDS;
}

export function addWord(progress: Progress, word: NewWord, today: string): Progress {
  const numbers = progress.myWords.map((other) => Number(other.id.slice("my:".length)));
  const id = `my:${Math.max(0, ...numbers) + 1}`;
  return {
    ...progress,
    myWords: [...progress.myWords, { ...word, id }],
    cards: [...withoutCard(progress, id), newCard(id, today)],
  };
}

// The card is not touched, so the word keeps its box and date.
export function editWord(progress: Progress, id: string, word: NewWord): Progress {
  const myWords = progress.myWords.map((other) => (other.id === id ? { ...word, id } : other));
  return { ...progress, myWords };
}

export function deleteWord(progress: Progress, id: string): Progress {
  return {
    ...progress,
    myWords: progress.myWords.filter((word) => word.id !== id),
    cards: withoutCard(progress, id),
  };
}

function withoutCard(progress: Progress, id: string) {
  return progress.cards.filter((card) => card.id !== id);
}
