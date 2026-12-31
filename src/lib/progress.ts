import type { Lesson, MyWord, Subject } from "./schema";
import { isDue, newCard, type Box, type Card } from "./srs";
import type { Progress } from "./store";
import { lessonQuestions, reviewQuestions, typeWord, type ShownQuestion } from "./words";

// A word question has the id "word/<word id>". Other ids cannot contain "/", so they never clash.
export function cardId(lesson: Lesson, question: { id: string }): string {
  return `${lesson.id}/${question.id}`;
}

// Adds a card for each word and question that has none yet. Existing cards keep their box and date.
export function finishLesson(progress: Progress, lesson: Lesson, today: string): Progress {
  const existing = new Set(progress.cards.map((card) => card.id));
  const added = lesson.pages
    .flatMap((page) => lessonQuestions(lesson, page))
    .map((question) => cardId(lesson, question))
    .filter((id) => !existing.has(id))
    .map((id) => newCard(id, today));

  return {
    ...progress,
    finishedLessons: [...new Set([...progress.finishedLessons, lesson.id])],
    cards: [...progress.cards, ...added],
  };
}

export function replaceCard(progress: Progress, changed: Card): Progress {
  return {
    ...progress,
    cards: progress.cards.map((card) => (card.id === changed.id ? changed : card)),
  };
}

// Built-in lessons come first. If an id is used twice, the built-in lesson wins.
export function allLessons(builtIn: Lesson[], progress: Progress): Lesson[] {
  const taken = new Set(builtIn.map((lesson) => lesson.id));
  return [...builtIn, ...progress.myLessons.filter((lesson) => !taken.has(lesson.id))];
}

export type FoundQuestion = {
  subject: Subject;
  question: ShownQuestion;
  lessonId: string | null; // null for my own words
};

export function findQuestion(
  lessons: Lesson[],
  id: string,
  myWords: MyWord[] = [],
): FoundQuestion | null {
  const myWord = myWords.find((word) => word.id === id);
  if (myWord) {
    const question = typeWord(myWord.subject, { ...myWord, alsoAccept: [] });
    return { subject: myWord.subject, question, lessonId: null };
  }

  for (const lesson of lessons) {
    for (const page of lesson.pages) {
      for (const question of reviewQuestions(lesson.subject, page)) {
        if (cardId(lesson, question) === id) {
          return { subject: lesson.subject, question, lessonId: lesson.id };
        }
      }
    }
  }
  return null;
}

// Skips cards whose question is gone, because there would be nothing to show.
export function dueCards(progress: Progress, lessons: Lesson[], today: string): Card[] {
  return progress.cards.filter(
    (card) => isDue(card, today) && findQuestion(lessons, card.id, progress.myWords),
  );
}

export type BoxCount = { box: Box; cards: number; due: number };

// Counts the cards in each review box, for the five trays on Home.
export function countBoxes(progress: Progress, lessons: Lesson[], today: string): BoxCount[] {
  const known = progress.cards.filter((card) => findQuestion(lessons, card.id, progress.myWords));
  const boxes: Box[] = [1, 2, 3, 4, 5];
  return boxes.map((box) => {
    const inBox = known.filter((card) => card.box === box);
    return { box, cards: inBox.length, due: inBox.filter((card) => isDue(card, today)).length };
  });
}
