import { useEffect, useRef, useState, type FormEvent } from "react";
import { checkAnswer, type CheckResult } from "../lib/check";
import type { Question, Subject } from "../lib/schema";
import { BuildInput, ChoiceInput, TypeInput } from "./inputs";

type Props = {
  subject: Subject;
  question: Question;
  onAnswer: (correct: boolean) => void;
  // Only in reviews:
  onCountAsRight?: () => void;
  onNext?: () => void;
};

export function QuestionView({ subject, question, onAnswer, onCountAsRight, onNext }: Props) {
  // The typed text, the chosen option, or the tiles joined into lines.
  const [given, setGiven] = useState("");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [overruled, setOverruled] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const inReview = onNext !== undefined;

  useEffect(() => {
    if (inReview) form.current?.querySelector<HTMLElement>("input, button")?.focus();
  }, [inReview]);

  useEffect(() => {
    if (result) feedback.current?.focus();
  }, [result]);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (result || given.trim() === "") return;
    const checked = checkQuestion(subject, question, given);
    setResult(checked);
    onAnswer(checked.correct);
  }

  function countAsRight() {
    setOverruled(true);
    onCountAsRight?.();
    feedback.current?.focus();
  }

  const canOverrule = question.kind === "type" && onCountAsRight && !overruled;

  return (
    <form ref={form} onSubmit={submit}>
      <fieldset disabled={result !== null}>
        <legend>{question.prompt}</legend>
        {question.code && <pre>{question.code}</pre>}
        {question.kind === "choice" && (
          <ChoiceInput options={question.options} given={given} onChange={setGiven} />
        )}
        {question.kind === "type" && <TypeInput given={given} onChange={setGiven} />}
        {question.kind === "build" && <BuildInput tiles={question.tiles} onChange={setGiven} />}
        {!result && <button type="submit">Check</button>}
      </fieldset>

      {result && (
        <div>
          <div ref={feedback} tabIndex={-1}>
            <p>
              <strong>{overruled ? "Counted as right." : result.correct ? "Right." : "Not right."}</strong>
            </p>
            {(!result.correct || result.showSpelling) && (
              <>
                <p>{result.correct ? "Correct spelling:" : "Answer:"}</p>
                <pre>{answerText(question)}</pre>
              </>
            )}
            <p>{question.explanation}</p>
          </div>
          {onNext && (
            <button type="button" onClick={onNext}>
              Next card
            </button>
          )}
          {!result.correct && canOverrule && (
            <button type="button" onClick={countAsRight}>
              Count it as right
            </button>
          )}
        </div>
      )}
    </form>
  );
}

function checkQuestion(subject: Subject, question: Question, given: string): CheckResult {
  if (question.kind === "type") {
    return checkAnswer(subject, given, [question.answer, ...question.alsoAccept]);
  }
  return { correct: given === answerText(question), showSpelling: false };
}

function answerText(question: Question): string {
  return question.kind === "build" ? question.answer.join("\n") : question.answer;
}
