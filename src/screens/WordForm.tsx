import { useRef, useState, type FormEvent } from "react";
import type { WordEntry } from "../lib/library";
import { findDuplicate, readDraft, type Draft } from "../lib/myWords";
import type { MyWord } from "../lib/schema";

type NewWord = Omit<MyWord, "id">;
type Props = {
  words: WordEntry[]; // to look for duplicates
  editing?: MyWord;
  onSave: (word: NewWord) => void;
  onCancel?: () => void;
};

export function WordForm({ words, editing, onSave, onCancel }: Props) {
  const [draft, setDraft] = useState<Draft>({
    subject: editing?.subject ?? "french",
    term: editing?.term ?? "",
    meaning: editing?.meaning ?? "",
    script: editing?.script ?? "",
  });
  const [error, setError] = useState("");
  const [duplicate, setDuplicate] = useState<WordEntry | null>(null);
  const termInput = useRef<HTMLInputElement>(null);

  function change(part: Partial<Draft>) {
    setDraft({ ...draft, ...part });
    setError("");
    setDuplicate(null);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const result = readDraft(draft);
    if (!result.ok) return setError(result.error);

    const found = findDuplicate(words, result.word, editing?.id);
    if (found && !duplicate) return setDuplicate(found); // the next press saves anyway

    onSave(result.word);
    change({ term: "", meaning: "", script: "" });
    termInput.current?.focus(); // ready for the next word
  }

  return (
    <form className="card" onSubmit={submit}>
      <fieldset>
        <legend>{editing ? `Edit "${editing.term}"` : "Add a word"}</legend>
        <label className="field">
          Language{" "}
          <select value={draft.subject} onChange={(event) => change({ subject: event.target.value as Draft["subject"] })}>
            <option value="french">French</option>
            <option value="hindi">Hindi</option>
          </select>
        </label>
        <label className="field">
          {draft.subject === "hindi" ? "Word, in Roman letters" : 'Word, with its article ("la clé")'}{" "}
          <input
            ref={termInput}
            autoFocus={editing !== undefined}
            required
            maxLength={200}
            autoCapitalize="none"
            spellCheck={false}
            value={draft.term}
            onChange={(event) => change({ term: event.target.value })}
          />
        </label>
        <label className="field">
          Meaning in English{" "}
          <input required maxLength={200} value={draft.meaning} onChange={(event) => change({ meaning: event.target.value })} />
        </label>
        {draft.subject === "hindi" && (
          <label className="field">
            Hindi script (optional){" "}
            <input lang="hi" maxLength={200} value={draft.script} onChange={(event) => change({ script: event.target.value })} />
          </label>
        )}

        {error && <p role="alert">{error}</p>}
        {duplicate && (
          <p role="alert">
            You already have "{duplicate.term}" ({duplicate.meaning}) in {duplicate.from}.
          </p>
        )}
        <div className="actions">
          <button type="submit" className="primary">
            {duplicate ? "Save anyway" : "Save"}
          </button>
          {onCancel && (
            <button type="button" onClick={onCancel}>
              Cancel
            </button>
          )}
        </div>
      </fieldset>
    </form>
  );
}
