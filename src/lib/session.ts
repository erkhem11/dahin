import { grade, type Card } from "./srs";

// One review session. The first card in the queue is on screen.
export type Session = {
  queue: Card[];
  answered: string[]; // ids of cards that already had their first answer
};

export type Step = {
  session: Session; // the session after this answer
  graded: Card | null; // the card to save, or null when this was not the first answer
};

export function startSession(dueCards: Card[]): Session {
  return { queue: dueCards, answered: [] };
}

// Does not change the old session. So "Count it as right" can simply answer again from there.
export function answerCard(session: Session, correct: boolean, today: string): Step {
  const [card, ...rest] = session.queue;
  if (!card) return { session, graded: null };

  const isFirstAnswer = !session.answered.includes(card.id);
  return {
    session: {
      queue: correct ? rest : [...rest, card],
      answered: isFirstAnswer ? [...session.answered, card.id] : session.answered,
    },
    graded: isFirstAnswer ? grade(card, correct, today) : null,
  };
}
