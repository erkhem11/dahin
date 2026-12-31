import { parseProgress, type Progress } from "./store";

const MAX_BACKUP_CHARS = 4_000_000; // browsers store about 5 million characters

export type BackupResult = { ok: true; progress: Progress } | { ok: false; error: string };

export function writeBackup(progress: Progress): string {
  return JSON.stringify(progress);
}

// Only reads the text. Nothing is saved here.
export function readBackup(pasted: string): BackupResult {
  if (pasted.trim() === "") return { ok: false, error: "Paste your backup first." };
  if (pasted.length > MAX_BACKUP_CHARS) return { ok: false, error: "This backup is too long." };

  const progress = parseProgress(pasted);
  if (!progress) {
    return { ok: false, error: "This is not a full Dahin backup. Copy all of it and try again." };
  }
  return { ok: true, progress };
}

export function describeProgress(progress: Progress): string[] {
  return [
    `Review cards: ${progress.cards.length}`,
    `Finished lessons: ${progress.finishedLessons.length}`,
    `My words: ${progress.myWords.length}`,
    `My lessons: ${progress.myLessons.length}`,
  ];
}
