import { useState } from "react";
import { lessons as builtInLessons } from "./lessons";
import { buildLibrary } from "./lib/library";
import { addLesson, AI_NOTE, deleteLesson } from "./lib/myLessons";
import { allLessons, countBoxes, dueCards, finishLesson, replaceCard } from "./lib/progress";
import type { Lesson } from "./lib/schema";
import { localDate, type Card } from "./lib/srs";
import { loadProgress, saveProgress, type LoadResult, type Progress } from "./lib/store";
import { BackupScreen } from "./screens/BackupScreen";
import { Home, type MenuScreen } from "./screens/Home";
import { LessonScreen } from "./screens/LessonScreen";
import { LibraryScreen } from "./screens/LibraryScreen";
import { MakeLessonScreen } from "./screens/MakeLessonScreen";
import { MyWordsScreen } from "./screens/MyWordsScreen";
import { ReviewScreen } from "./screens/ReviewScreen";
import { useToday } from "./useToday";

type Screen = { name: "home" | "review" | MenuScreen } | { name: "lesson"; lesson: Lesson };

const LOAD_MESSAGES: Record<LoadResult["problem"], string> = {
  none: "",
  broken: "Your saved progress could not be read, so you are starting fresh. A copy of it was kept.",
  blocked: "This browser is blocking storage, so your progress will not be saved.",
};

export function App() {
  const [loaded] = useState(() => loadProgress());
  const [progress, setProgress] = useState(loaded.progress);
  const [saveFailed, setSaveFailed] = useState(false);
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const [message, setMessage] = useState(""); // shown on Home after something was done

  const lessons = allLessons(builtInLessons, progress);
  const today = useToday();
  const due = dueCards(progress, lessons, today);

  function update(changed: Progress) {
    setProgress(changed);
    setSaveFailed(!saveProgress(changed));
  }

  function goHome(done = "") {
    setMessage(done);
    setScreen({ name: "home" });
  }

  function finish(lesson: Lesson) {
    const changed = finishLesson(progress, lesson, localDate());
    update(changed);
    goHome(`Lesson finished. New cards: ${changed.cards.length - progress.cards.length}.`);
  }

  function saveAnswer(graded: Card | null) {
    update(graded ? replaceCard(progress, graded) : progress);
  }

  // Only replaces the progress on screen when the browser could save the new one.
  function replaceProgress(backup: Progress) {
    const saved = saveProgress(backup);
    setSaveFailed(!saved);
    if (!saved) return;
    setProgress(backup);
    goHome("Your backup is back.");
  }

  return (
    <>
      {loaded.problem !== "none" && <p role="alert">{LOAD_MESSAGES[loaded.problem]}</p>}
      {saveFailed && <p role="alert">Your progress could not be saved.</p>}

      {screen.name === "home" && (
        <Home
          lessons={lessons}
          progress={progress}
          boxes={countBoxes(progress, lessons, today)}
          dueCount={due.length}
          message={message}
          onReview={() => setScreen({ name: "review" })}
          onOpenLesson={(lesson) => setScreen({ name: "lesson", lesson })}
          onOpenScreen={(name) => setScreen({ name })}
          onDeleteLesson={(lesson) => {
            update(deleteLesson(progress, lesson.id));
            setMessage(`Deleted "${lesson.title}".`);
          }}
        />
      )}
      {screen.name === "lesson" && (
        <LessonScreen
          lesson={screen.lesson}
          note={progress.myLessons.includes(screen.lesson) ? AI_NOTE : undefined}
          onFinish={() => finish(screen.lesson)}
          onLeave={() => goHome()}
        />
      )}
      {screen.name === "review" && (
        <ReviewScreen
          cards={due}
          lessons={lessons}
          progress={progress}
          onAnswer={saveAnswer}
          onLeave={() => goHome()}
        />
      )}
      {screen.name === "library" && (
        <LibraryScreen library={buildLibrary(progress, lessons)} onLeave={() => goHome()} />
      )}
      {screen.name === "myWords" && (
        <MyWordsScreen
          progress={progress}
          words={buildLibrary(progress, lessons).words}
          onChange={update}
          onLeave={() => goHome()}
        />
      )}
      {screen.name === "makeLesson" && (
        <MakeLessonScreen
          progress={progress}
          lessons={lessons}
          onAdd={(lesson) => {
            update(addLesson(progress, lesson));
            goHome(`Added "${lesson.title}".`);
          }}
          onLeave={() => goHome()}
        />
      )}
      {screen.name === "backup" && (
        <BackupScreen
          progress={progress}
          builtInLessons={builtInLessons}
          onReplace={replaceProgress}
          onLeave={() => goHome()}
        />
      )}
    </>
  );
}
