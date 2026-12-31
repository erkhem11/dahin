import type { Lesson, Subject } from "../lib/schema";
import { FocusHeading } from "./FocusHeading";

const SUBJECTS: [Subject, string][] = [
  ["arduino", "Arduino"],
  ["french", "French"],
  ["hindi", "Hindi"],
];

type Props = {
  lessons: Lesson[];
  finishedLessons: string[];
  dueCount: number;
  onReview: () => void;
  onOpen: (lesson: Lesson) => void;
};

export function Home({ lessons, finishedLessons, dueCount, onReview, onOpen }: Props) {
  return (
    <main>
      <FocusHeading>Dahin</FocusHeading>
      <p>{dueCount === 1 ? "1 card is due today." : `${dueCount} cards are due today.`}</p>
      {dueCount > 0 && <button onClick={onReview}>Start review</button>}

      {SUBJECTS.map(([subject, name]) => {
        const subjectLessons = lessons.filter((lesson) => lesson.subject === subject);
        return (
          <section key={subject}>
            <h2>{name}</h2>
            {subjectLessons.length === 0 && <p>No lessons yet.</p>}
            <ul>
              {subjectLessons.map((lesson) => (
                <li key={lesson.id}>
                  <button onClick={() => onOpen(lesson)}>{lesson.title}</button>
                  {finishedLessons.includes(lesson.id) && " Finished"}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
