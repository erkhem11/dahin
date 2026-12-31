import type { Lesson, Subject } from "./schema";
import { isDue, newCard, type Card } from "./srs";
import type { Progress } from "./store";
import { lessonQuestions, reviewQuestions, type ShownQuestion } from "./words";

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

export type FoundQuestion = { subject: Subject; question: ShownQuestion };

export function findQuestion(lessons: Lesson[], id: string): FoundQuestion | null {
  for (const lesson of lessons) {
    for (const page of lesson.pages) {
      for (const question of reviewQuestions(lesson.subject, page)) {
        if (cardId(lesson, question) === id) return { subject: lesson.subject, question };
      }
    }
  }
  return null;
}

// Skips cards whose question is gone, because there would be nothing to show.
export function dueCards(progress: Progress, lessons: Lesson[], today: string): Card[] {
  return progress.cards.filter((card) => isDue(card, today) && findQuestion(lessons, card.id));
}
