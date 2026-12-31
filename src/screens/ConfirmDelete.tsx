import { useState } from "react";

type Props = { question: string; label: string; onDelete: () => void };

// Asks first. The focus starts on Cancel, so pressing Enter twice deletes nothing.
export function ConfirmDelete({ question, label, onDelete }: Props) {
  const [step, setStep] = useState<"closed" | "asking" | "cancelled">("closed");

  if (step !== "asking") {
    return (
      <button type="button" aria-label={label} autoFocus={step === "cancelled"} onClick={() => setStep("asking")}>
        Delete
      </button>
    );
  }
  return (
    <span className="confirm" role="group" aria-label={question}>
      <span>{question}</span>
      <button type="button" autoFocus onClick={() => setStep("cancelled")}>
        Cancel
      </button>
      <button type="button" className="danger" onClick={onDelete}>
        Yes, delete
      </button>
    </span>
  );
}
