import { useState } from "react";
import type { Lesson, Page } from "../lib/schema";
import { chooseMeaning, pageStep } from "../lib/words";
import { FocusHeading } from "./FocusHeading";
import { PageContent, WordList } from "./PageContent";
import { QuestionView } from "./QuestionView";

type Props = {
  lesson: Lesson;
  page: Page;
  answered: string[];
  onAnswer: (questionId: string) => void;
};

export function LessonPage({ lesson, page, answered, onAnswer }: Props) {
  const [testStarted, setTestStarted] = useState(false);
  const step = pageStep(page, testStarted, answered);
  const hasWords = page.words.length > 0;

  return (
    <>
      <PageContent page={page} />

      {step === "list" && (
        <>
          <h2>Words</h2>
          <WordList words={page.words} />
          <button className="primary" onClick={() => setTestStarted(true)}>Test me</button>
        </>
      )}

      {/* The word questions stay, so you can still read the last explanation. */}
      {hasWords && testStarted && (
        <>
          <FocusHeading level={2}>What do these words mean?</FocusHeading>
          {page.words.map((word) => {
            const question = chooseMeaning(lesson, word);
            return (
              <QuestionView
                key={question.id}
                subject={lesson.subject}
                question={question}
                onAnswer={() => onAnswer(question.id)}
              />
            );
          })}
        </>
      )}

      {step === "questions" && (
        <>
          {hasWords && (
            <>
              <h2>Words</h2>
              <WordList words={page.words} />
            </>
          )}
          <h2>Questions</h2>
          {page.questions.map((question) => (
            <QuestionView
              key={question.id}
              subject={lesson.subject}
              question={question}
              onAnswer={() => onAnswer(question.id)}
            />
          ))}
        </>
      )}
    </>
  );
}
