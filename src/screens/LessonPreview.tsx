import type { Lesson } from "../lib/schema";
import { SUBJECT_NAMES } from "../lib/schema";
import { answerText } from "../lib/question";
import { PageContent, WordList } from "./PageContent";

// Shows everything in the lesson, with the answers, so you can check it before adding it.
export function LessonPreview({ lesson }: { lesson: Lesson }) {
  return (
    <>
      <p>
        {SUBJECT_NAMES[lesson.subject]}: <strong>{lesson.title}</strong>. Pages: {lesson.pages.length}.
      </p>
      {lesson.pages.map((page, index) => (
        <section key={index}>
          <h3>
            {index + 1}. {page.title}
          </h3>
          <PageContent page={page} />
          <WordList words={page.words} />
          <ol>
            {page.questions.map((question) => (
              <li key={question.id}>
                {question.prompt}
                {question.code && <pre>{question.code}</pre>}
                {question.kind === "choice" && <p>Options: {question.options.join(" / ")}</p>}
                {question.kind === "build" && <p>Tiles: {question.tiles.join(" / ")}</p>}
                <p>Answer:</p>
                <pre>{answerText(question)}</pre>
                <p>{question.explanation}</p>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </>
  );
}
