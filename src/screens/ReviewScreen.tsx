import { useState } from "react";
import { findQuestion } from "../lib/progress";
import type { Lesson } from "../lib/schema";
import { answerCard, startSession, type Session } from "../lib/session";
import { localDate, type Card } from "../lib/srs";
import { FocusHeading } from "./FocusHeading";
import { QuestionView } from "./QuestionView";

type Props = {
  cards: Card[]; // the due cards when the review starts
  lessons: Lesson[];
  onAnswer: (graded: Card | null) => void;
  onLeave: () => void;
};

export function ReviewScreen({ cards, lessons, onAnswer, onLeave }: Props) {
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
  const found = card && findQuestion(lessons, card.id);

  if (!found) {
    return (
      <main>
        <FocusHeading>Review finished</FocusHeading>
        <button onClick={onLeave}>Home</button>
      </main>
    );
  }

  return (
    <main>
      <button onClick={onLeave}>Stop review</button>
      <h1>Review</h1>
      <p>Cards left: {session.queue.length}</p>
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
