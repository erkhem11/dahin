import { useState } from "react";
import { describeProgress, readBackup, writeBackup, type BackupResult } from "../lib/backup";
import type { Lesson } from "../lib/schema";
import type { Progress } from "../lib/store";
import { CopyText } from "./CopyText";
import { BackButton } from "./BackButton";
import { FocusHeading } from "./FocusHeading";

type Props = {
  progress: Progress;
  builtInLessons: Lesson[];
  onReplace: (progress: Progress) => void;
  onLeave: () => void;
};

export function BackupScreen({ progress, builtInLessons, onReplace, onLeave }: Props) {
  const [pasted, setPasted] = useState("");
  const [result, setResult] = useState<BackupResult | null>(null);

  return (
    <main>
      <BackButton onClick={onLeave}>Home</BackButton>
      <FocusHeading>Backup</FocusHeading>

      <h2>Copy your progress</h2>
      <CopyText label="Keep this text somewhere safe." text={writeBackup(progress)} />

      <h2>Bring back a backup</h2>
      <label className="field">
        Paste a backup
        <textarea
          rows={8}
          spellCheck={false}
          value={pasted}
          onChange={(event) => {
            setPasted(event.target.value);
            setResult(null);
          }}
        />
      </label>
      <button className="primary" onClick={() => setResult(readBackup(pasted, builtInLessons))}>Check the backup</button>

      {result && !result.ok && <p role="alert">{result.error} Nothing was changed.</p>}
      {result?.ok && (
        <>
          <FocusHeading level={2}>Replace your progress?</FocusHeading>
          <div className="compare">
            <Contents title="You have now" progress={progress} />
            <Contents title="In the backup" progress={result.progress} />
          </div>
          <p>Your progress now will be lost, unless you copied it above.</p>
          <div className="actions">
            <button className="danger" onClick={() => onReplace(result.progress)}>
              Replace my progress
            </button>
            <button onClick={() => setResult(null)}>Cancel</button>
          </div>
        </>
      )}
    </main>
  );
}

function Contents({ title, progress }: { title: string; progress: Progress }) {
  return (
    <section className="card">
      <h3>{title}</h3>
      <ul>
        {describeProgress(progress).map((line) => (
          <li key={line}>{line}</li>
        ))}
        {progress.myLessons.map((lesson) => (
          <li key={lesson.id}>Lesson: {lesson.title}</li>
        ))}
      </ul>
    </section>
  );
}
