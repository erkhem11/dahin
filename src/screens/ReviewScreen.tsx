import { useState } from "react";
import { AI_NOTE } from "../lib/myLessons";
import { findQuestion } from "../lib/progress";
import type { Lesson } from "../lib/schema";
import { answerCard, startSession, type Session } from "../lib/session";
import { localDate, type Card } from "../lib/srs";
import type { Progress } from "../lib/store";
import { BackButton } from "./BackButton";
import { FocusHeading } from "./FocusHeading";
import { QuestionView } from "./QuestionView";
import { SubjectTag } from "./SubjectTag";

type Props = {
  cards: Card[]; // the due cards when the review starts
  lessons: Lesson[];
  progress: Progress;
  onAnswer: (graded: Card | null) => void;
  onLeave: () => void;
};

export function ReviewScreen({ cards, lessons, progress, onAnswer, onLeave }: Props) {
  const [session, setSession] = useState(() => startSession(cards));
  const [nextSession, setNextSession] = useState<Session | null>(null); // set after an answer
  const [turn, setTurn] = useState(0);

  // "Count it as right" calls this a second time. It starts from the same session,
  // so the right answer replaces the wrong one.
  function answer(correct: boolean) {
    const step = answerCard(session, correct, localDate());
    setNextSession(step.session);
    onAnswer(step.graded);
  }

  function next() {
    if (!nextSession) return;
    setSession(nextSession);
    setNextSession(null);
    setTurn(turn + 1);
  }

  const card = session.queue[0];
  const found = card && findQuestion(lessons, card.id, progress.myWords);

  if (!found) {
    return (
      <main>
        <FocusHeading>Review finished</FocusHeading>
        <button className="primary" onClick={onLeave}>
          Home
        </button>
      </main>
    );
  }

  return (
    <main data-subject={found.subject}>
      <BackButton onClick={onLeave}>Stop review</BackButton>
      <h1>Review</h1>
      <p className="where">
        <SubjectTag subject={found.subject} /> Cards left: {session.queue.length}
      </p>
      {progress.myLessons.some((lesson) => lesson.id === found.lessonId) && (
        <p className="note">{AI_NOTE}</p>
      )}
      <QuestionView
        key={turn} // a new turn starts with an empty question, even for the same card
        subject={found.subject}
        question={found.question}
        onAnswer={answer}
        onCountAsRight={() => answer(true)}
        onNext={next}
      />
    </main>
  );
}
