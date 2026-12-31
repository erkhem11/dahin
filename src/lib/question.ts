import { checkAnswer, matchedAnswer, type CheckResult } from "./check";
import type { Question, Subject } from "./schema";

type TypeQuestion = Extract<Question, { kind: "type" }>;

// given is the typed text, the chosen option, or the tiles joined into lines.
export function checkQuestion(subject: Subject, question: Question, given: string): CheckResult {
  if (question.kind === "type") return checkAnswer(subject, given, acceptedAnswers(question));
  return { correct: given === answerText(question), showSpelling: false };
}

export function answerText(question: Question): string {
  return question.kind === "build" ? question.answer.join("\n") : question.answer;
}

export function correctSpelling(subject: Subject, question: Question, given: string): string {
  if (question.kind !== "type") return answerText(question);
  return matchedAnswer(subject, given, acceptedAnswers(question)) ?? question.answer;
}

function acceptedAnswers(question: TypeQuestion): string[] {
  return [question.answer, ...question.alsoAccept];
}
