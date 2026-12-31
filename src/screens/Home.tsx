import { AI_NOTE } from "../lib/myLessons";
import { SUBJECT_NAMES, subjectSchema, type Lesson } from "../lib/schema";
import type { Progress } from "../lib/store";
import { ConfirmDelete } from "./ConfirmDelete";
import { FocusHeading } from "./FocusHeading";

export type MenuScreen = "library" | "myWords" | "makeLesson" | "backup";

const MENU: [MenuScreen, string][] = [
  ["library", "Words and grammar"],
  ["myWords", "My words"],
  ["makeLesson", "Make a lesson"],
  ["backup", "Backup"],
];

type Props = {
  lessons: Lesson[];
  progress: Progress;
  dueCount: number;
  message: string;
  onReview: () => void;
  onOpenLesson: (lesson: Lesson) => void;
  onOpenScreen: (screen: MenuScreen) => void;
  onDeleteLesson: (lesson: Lesson) => void;
};

export function Home(props: Props) {
  const { lessons, progress, dueCount, message } = props;
  return (
    <main>
      {/* A new key moves the focus back up after a lesson was deleted. */}
      <FocusHeading key={message}>Dahin</FocusHeading>
      <p role="status">{message}</p>
      <p>{dueCount === 1 ? "1 card is due today." : `${dueCount} cards are due today.`}</p>
      {dueCount > 0 && <button onClick={props.onReview}>Start review</button>}

      <nav aria-label="More">
        {MENU.map(([screen, name]) => (
          <button key={screen} onClick={() => props.onOpenScreen(screen)}>
            {name}
          </button>
        ))}
      </nav>

      {subjectSchema.options.map((subject) => (
        <section key={subject}>
          <h2>{SUBJECT_NAMES[subject]}</h2>
          <ul>
            {lessons
              .filter((lesson) => lesson.subject === subject)
              .map((lesson) => (
                <li key={lesson.id}>
                  <button onClick={() => props.onOpenLesson(lesson)}>{lesson.title}</button>
                  {progress.finishedLessons.includes(lesson.id) && " Finished"}
                  {progress.myLessons.includes(lesson) && (
                    <>
                      {" "}
                      <small>{AI_NOTE}</small>{" "}
                      <ConfirmDelete
                        label={`Delete ${lesson.title}`}
                        question={`Delete "${lesson.title}" and its review cards?`}
                        onDelete={() => props.onDeleteLesson(lesson)}
                      />
                    </>
                  )}
                </li>
              ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
