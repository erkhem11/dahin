import { useState } from "react";
import type { Lesson } from "../lib/schema";
import { lessonQuestions } from "../lib/words";
import { FocusHeading } from "./FocusHeading";
import { LessonPage } from "./LessonPage";

type Props = { lesson: Lesson; note?: string; onFinish: () => void; onLeave: () => void };

export function LessonScreen({ lesson, note, onFinish, onLeave }: Props) {
  const [current, setCurrent] = useState(0);
  const [answered, setAnswered] = useState<string[]>([]);

  const page = lesson.pages[current]!;
  const pageDone = lessonQuestions(lesson, page).every((question) => answered.includes(question.id));
  const isLast = current === lesson.pages.length - 1;

  return (
    <main>
      <button onClick={onLeave}>Leave lesson</button>
      <p>
        {lesson.title}, page {current + 1} of {lesson.pages.length}
      </p>

      {note && <p>{note}</p>}

      {/* Other pages are hidden, not removed, so Back still shows your answers. */}
      {lesson.pages.map((lessonPage, index) => (
        <section key={index} hidden={index !== current}>
          {index === current && <FocusHeading>{lessonPage.title}</FocusHeading>}
          <LessonPage
            lesson={lesson}
            page={lessonPage}
            answered={answered}
            onAnswer={(id) => setAnswered((ids) => [...ids, id])}
          />
        </section>
      ))}

      {!pageDone && <p>Answer every question on this page to go on.</p>}
      <button disabled={current === 0} onClick={() => setCurrent(current - 1)}>
        Back
      </button>
      <button disabled={!pageDone} onClick={isLast ? onFinish : () => setCurrent(current + 1)}>
        {isLast ? "Finish lesson" : "Next"}
      </button>
    </main>
  );
}
