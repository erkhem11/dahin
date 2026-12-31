import { useState } from "react";
import type { Lesson } from "../lib/schema";
import { lessonQuestions } from "../lib/words";
import { FocusHeading } from "./FocusHeading";
import { PageContent } from "./PageContent";
import { QuestionView } from "./QuestionView";

type Props = { lesson: Lesson; onFinish: () => void; onLeave: () => void };

export function LessonScreen({ lesson, onFinish, onLeave }: Props) {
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

      {/* Other pages are hidden, not removed, so Back still shows your answers. */}
      {lesson.pages.map((lessonPage, index) => (
        <section key={index} hidden={index !== current}>
          {index === current && <FocusHeading>{lessonPage.title}</FocusHeading>}
          <PageContent page={lessonPage} />
          <h2>Questions</h2>
          {lessonQuestions(lesson, lessonPage).map((question) => (
            <QuestionView
              key={question.id}
              subject={lesson.subject}
              question={question}
              onAnswer={() => setAnswered((ids) => [...ids, question.id])}
            />
          ))}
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
