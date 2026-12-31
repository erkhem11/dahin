import { useState } from "react";
import { AI_NOTE, checkNewLesson } from "../lib/myLessons";
import { lessonPrompt, MAX_TOPIC_CHARS, newLessonId } from "../lib/prompt";
import { SUBJECT_NAMES, subjectSchema, type Lesson, type LessonResult, type Subject } from "../lib/schema";
import type { Progress } from "../lib/store";
import { CopyText } from "./CopyText";
import { BackButton } from "./BackButton";
import { FocusHeading } from "./FocusHeading";
import { LessonPreview } from "./LessonPreview";

type Props = {
  progress: Progress;
  lessons: Lesson[];
  onAdd: (lesson: Lesson) => void;
  onLeave: () => void;
};

export function MakeLessonScreen({ progress, lessons, onAdd, onLeave }: Props) {
  const [subject, setSubject] = useState<Subject>("french");
  const [topic, setTopic] = useState("");
  const [pasted, setPasted] = useState("");
  const [result, setResult] = useState<LessonResult | null>(null);

  const id = newLessonId(subject, topic, lessons.map((lesson) => lesson.id));

  return (
    <main>
      <BackButton onClick={onLeave}>Home</BackButton>
      <FocusHeading>Make a lesson</FocusHeading>

      <h2>1. Choose a topic</h2>
      <label className="field">
        Subject{" "}
        <select value={subject} onChange={(event) => setSubject(event.target.value as Subject)}>
          {subjectSchema.options.map((each) => (
            <option key={each} value={each}>
              {SUBJECT_NAMES[each]}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Topic{" "}
        <input maxLength={MAX_TOPIC_CHARS} value={topic} onChange={(event) => setTopic(event.target.value)} />
      </label>

      <h2>2. Copy this into any AI</h2>
      {topic.trim() ? (
        <CopyText key={subject + topic} label="Prompt" text={lessonPrompt(subject, topic, id)} />
      ) : (
        <p>Type a topic first.</p>
      )}

      <h2>3. Paste the answer</h2>
      <label className="field">
        The AI's answer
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
      <button className="primary" onClick={() => setResult(checkNewLesson(pasted, progress, lessons))}>
        Check the lesson
      </button>

      {result && !result.ok && <p role="alert">{result.error}</p>}
      {result?.ok && (
        <>
          <FocusHeading level={2}>4. Read it, then add it</FocusHeading>
          <p className="note">{AI_NOTE}</p>
          <LessonPreview lesson={result.lesson} />
          <div className="actions">
            <button className="primary" onClick={() => onAdd(result.lesson)}>
              Add this lesson
            </button>
            <button onClick={() => setResult(null)}>Cancel</button>
          </div>
        </>
      )}
    </main>
  );
}
