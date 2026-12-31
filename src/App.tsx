import { useState } from "react";
import { lessons } from "./lessons";
import { dueCards, finishLesson, replaceCard } from "./lib/progress";
import type { Lesson } from "./lib/schema";
import { localDate, type Card } from "./lib/srs";
import { loadProgress, saveProgress, type LoadResult, type Progress } from "./lib/store";
import { Home } from "./screens/Home";
import { LessonScreen } from "./screens/LessonScreen";
import { ReviewScreen } from "./screens/ReviewScreen";
import { useToday } from "./useToday";

type Screen = { name: "home" } | { name: "review" } | { name: "lesson"; lesson: Lesson };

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
  const due = dueCards(progress, lessons, useToday());

  function update(changed: Progress) {
    setProgress(changed);
    setSaveFailed(!saveProgress(changed));
  }

  function finish(lesson: Lesson) {
    update(finishLesson(progress, lesson, localDate()));
    goHome();
  }

  function saveAnswer(graded: Card | null) {
    update(graded ? replaceCard(progress, graded) : progress);
  }

  const goHome = () => setScreen({ name: "home" });

  return (
    <>
      {loaded.problem !== "none" && <p role="alert">{LOAD_MESSAGES[loaded.problem]}</p>}
      {saveFailed && <p role="alert">Your progress could not be saved.</p>}

      {screen.name === "home" && (
        <Home
          lessons={lessons}
          finishedLessons={progress.finishedLessons}
          dueCount={due.length}
          onReview={() => setScreen({ name: "review" })}
          onOpen={(lesson) => setScreen({ name: "lesson", lesson })}
        />
      )}
      {screen.name === "lesson" && (
        <LessonScreen lesson={screen.lesson} onFinish={() => finish(screen.lesson)} onLeave={goHome} />
      )}
      {screen.name === "review" && (
        <ReviewScreen cards={due} lessons={lessons} onAnswer={saveAnswer} onLeave={goHome} />
      )}
    </>
  );
}
