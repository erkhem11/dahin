import { useEffect, useRef, useState, type FormEvent } from "react";
import type { CheckResult } from "../lib/check";
import { answerText, checkQuestion, correctSpelling } from "../lib/question";
import type { Subject } from "../lib/schema";
import type { ShownQuestion } from "../lib/words";
import { BuildInput, ChoiceInput, TypeInput } from "./inputs";

type Props = {
  subject: Subject;
  question: ShownQuestion;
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

  const isRight = overruled || result?.correct;
  const canOverrule = question.kind === "type" && onCountAsRight && !overruled;

  return (
    <form className="card" ref={form} onSubmit={submit}>
      <fieldset disabled={result !== null}>
        <legend>{question.prompt}</legend>
        {question.code && <pre>{question.code}</pre>}
        {question.kind === "choice" && (
          <ChoiceInput options={question.options} given={given} onChange={setGiven} />
        )}
        {question.kind === "type" && <TypeInput given={given} onChange={setGiven} />}
        {question.kind === "build" && <BuildInput tiles={question.tiles} onChange={setGiven} />}
        {!result && (
          <button type="submit" className="primary">
            Check
          </button>
        )}
      </fieldset>

      {result && (
        <div>
          <div ref={feedback} tabIndex={-1} className={isRight ? "feedback right" : "feedback wrong"}>
            <p>
              <strong>
                <span aria-hidden="true">{isRight ? "✓" : "✗"}</span>{" "}
                {overruled ? "Counted as right." : isRight ? "Right." : "Not right."}
              </strong>
            </p>
            {(!result.correct || result.showSpelling) && (
              <>
                <p>{result.correct ? "Correct spelling:" : "Answer:"}</p>
                <pre>{result.correct ? correctSpelling(subject, question, given) : answerText(question)}</pre>
              </>
            )}
            <p>
              {question.explanation} {question.script && <small lang="hi">{question.script}</small>}
            </p>
          </div>
          {onNext && (
            <div className="actions">
              <button type="button" className="primary" onClick={onNext}>
                Next card
              </button>
              {!result.correct && canOverrule && (
                <button type="button" onClick={countAsRight}>
                  Count it as right
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </form>
  );
}
