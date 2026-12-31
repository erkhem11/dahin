import { useState } from "react";
import type { WordEntry } from "../lib/library";
import { addWord, canAddWord, deleteWord, editWord } from "../lib/myWords";
import { localDate } from "../lib/srs";
import { MAX_MY_WORDS, type Progress } from "../lib/store";
import { ConfirmDelete } from "./ConfirmDelete";
import { BackButton } from "./BackButton";
import { FocusHeading } from "./FocusHeading";
import { SubjectTag } from "./SubjectTag";
import { WordForm } from "./WordForm";

type Props = {
  progress: Progress;
  words: WordEntry[];
  onChange: (progress: Progress) => void;
  onLeave: () => void;
};

export function MyWordsScreen({ progress, words, onChange, onLeave }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [listChanges, setListChanges] = useState(0);

  function save(changed: Progress, done: string) {
    onChange(changed);
    setMessage(done);
    setEditingId(null);
  }

  function saveFromList(changed: Progress, done: string) {
    save(changed, done);
    setListChanges(listChanges + 1);
  }

  return (
    <main>
      <BackButton onClick={onLeave}>Home</BackButton>
      {/* A new key moves the focus back up after a word was edited or deleted. */}
      <FocusHeading key={listChanges}>My words</FocusHeading>
      <p role="status">{message}</p>

      {canAddWord(progress) ? (
        <WordForm
          words={words}
          onSave={(word) => save(addWord(progress, word, localDate()), `Added "${word.term}". First review: tomorrow.`)}
        />
      ) : (
        <p>You have {MAX_MY_WORDS} words, which is the limit. Delete one to add another.</p>
      )}

      <h2>Your words: {progress.myWords.length}</h2>
      <ul className="rows">
        {progress.myWords.map((word) => (
          <li key={word.id}>
            {editingId === word.id ? (
              <WordForm
                words={words}
                editing={word}
                onSave={(changed) => saveFromList(editWord(progress, word.id, changed), `Changed "${changed.term}".`)}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <>
                <span className="word">
                  <SubjectTag subject={word.subject} /> <strong>{word.term}</strong>{" "}
                  {word.script && <small lang="hi">{word.script}</small>} <span>{word.meaning}</span>
                </span>
                <span className="actions">
                  <button aria-label={`Edit ${word.term}`} onClick={() => setEditingId(word.id)}>
                    Edit
                  </button>
                  <ConfirmDelete
                    label={`Delete ${word.term}`}
                    question={`Delete "${word.term}" and its review card?`}
                    onDelete={() => saveFromList(deleteWord(progress, word.id), `Deleted "${word.term}".`)}
                  />
                </span>
              </>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
