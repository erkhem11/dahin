import { answerText, checkQuestion } from "./question";
import { readLesson, type Lesson, type LessonResult } from "./schema";
import { MAX_MY_LESSONS, type Progress } from "./store";
import { lessonQuestions, reviewQuestions } from "./words";

export const AI_NOTE = "Made with AI, may contain mistakes";

// lessons is every lesson in the app, built-in and mine.
export function checkNewLesson(pasted: string, progress: Progress, lessons: Lesson[]): LessonResult {
  if (progress.myLessons.length >= MAX_MY_LESSONS) {
    return { ok: false, error: `You can keep ${MAX_MY_LESSONS} lessons. Delete one first.` };
  }

  const result = readLesson(pasted);
  if (!result.ok) return result;
  const { lesson } = result;

  if (lessons.some((other) => other.id === lesson.id)) {
    return { ok: false, error: `You already have a lesson with the id "${lesson.id}".` };
  }
  const stuck = findStuckAnswer(lesson);
  if (stuck) return { ok: false, error: `The answer "${stuck}" could never be typed right.` };
  return result;
}

// An answer like ";" is empty after ignoring punctuation, so its card could never be finished.
function findStuckAnswer(lesson: Lesson): string | undefined {
  return lesson.pages
    .flatMap((page) => [...lessonQuestions(lesson, page), ...reviewQuestions(lesson.subject, page)])
    .filter((question) => !checkQuestion(lesson.subject, question, answerText(question)).correct)
    .map(answerText)[0];
}

export function addLesson(progress: Progress, lesson: Lesson): Progress {
  return { ...progress, myLessons: [...progress.myLessons, lesson] };
}

export function deleteLesson(progress: Progress, id: string): Progress {
  return {
    ...progress,
    myLessons: progress.myLessons.filter((lesson) => lesson.id !== id),
    finishedLessons: progress.finishedLessons.filter((finished) => finished !== id),
    cards: progress.cards.filter((card) => !card.id.startsWith(`${id}/`)),
  };
}
