import { AI_NOTE } from "../lib/myLessons";
import type { BoxCount } from "../lib/progress";
import { subjectSchema, type Lesson } from "../lib/schema";
import type { Progress } from "../lib/store";
import { ConfirmDelete } from "./ConfirmDelete";
import { FocusHeading } from "./FocusHeading";
import { SubjectTag } from "./SubjectTag";
import { Trays } from "./Trays";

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
  boxes: BoxCount[];
  dueCount: number;
  message: string;
  onReview: () => void;
  onOpenLesson: (lesson: Lesson) => void;
  onOpenScreen: (screen: MenuScreen) => void;
  onDeleteLesson: (lesson: Lesson) => void;
};

export function Home(props: Props) {
  const { lessons, progress, boxes, dueCount, message } = props;
  return (
    <main className="home">
      {/* A new key moves the focus back up after a lesson was deleted. */}
      <FocusHeading key={message}>Dahin</FocusHeading>
      <p role="status">{message}</p>

      <section className="today">
        <div className="today-action">
          <p className="today-count">
            {dueCount === 1 ? "1 card is due today." : `${dueCount} cards are due today.`}
          </p>
          {dueCount > 0 ? (
            <button className="primary big" onClick={props.onReview}>
              Review
            </button>
          ) : (
            <p>Pick a lesson to add new cards.</p>
          )}
        </div>
        <Trays boxes={boxes} />
        <p className="hint">
          A right answer moves a card to the next box, so it waits longer. A wrong answer moves it back to box 1.
        </p>
      </section>

      <div className="subjects">
        {subjectSchema.options.map((subject) => (
          <section key={subject} className="subject" data-subject={subject}>
            <h2>
              <SubjectTag subject={subject} />
            </h2>
            <ul className="rows">
              {lessons
                .filter((lesson) => lesson.subject === subject)
                .map((lesson) => (
                  <li key={lesson.id}>
                    <button className="lesson" onClick={() => props.onOpenLesson(lesson)}>
                      <span>{lesson.title}</span>
                      {progress.finishedLessons.includes(lesson.id) && (
                        <small>
                          <span aria-hidden="true">✓</span> Finished
                        </small>
                      )}
                    </button>
                    {progress.myLessons.includes(lesson) && (
                      <>
                        <small className="note">{AI_NOTE}</small>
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
      </div>

      <nav aria-label="More">
        {MENU.map(([screen, name]) => (
          <button key={screen} onClick={() => props.onOpenScreen(screen)}>
            {name}
          </button>
        ))}
      </nav>
    </main>
  );
}
