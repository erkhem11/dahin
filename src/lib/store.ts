import { z } from "zod";

export const PROGRESS_KEY = "dahin-progress";
export const BROKEN_KEY = "dahin-progress-broken";

const progressSchema = z.object({
  version: z.literal(1),
  finishedLessons: z.array(z.string()),
  cards: z.array(
    z.object({
      id: z.string().min(1),
      box: z.literal([1, 2, 3, 4, 5]),
      due: z.iso.date(),
    }),
  ),
});

export type Progress = z.infer<typeof progressSchema>;
export type LoadResult = { progress: Progress; problem: "none" | "broken" | "blocked" };
type GetStorage = () => Pick<Storage, "getItem" | "setItem">;

// A function, because just touching localStorage throws when the browser blocks it.
const browserStorage: GetStorage = () => window.localStorage;

export function emptyProgress(): Progress {
  return { version: 1, finishedLessons: [], cards: [] };
}

export function loadProgress(getStorage: GetStorage = browserStorage): LoadResult {
  let saved: string | null;
  try {
    saved = getStorage().getItem(PROGRESS_KEY);
  } catch {
    return { progress: emptyProgress(), problem: "blocked" };
  }
  if (saved === null) return { progress: emptyProgress(), problem: "none" };

  const progress = parseProgress(saved);
  if (progress) return { progress, problem: "none" };

  keepBrokenCopy(saved, getStorage);
  return { progress: emptyProgress(), problem: "broken" };
}

// Returns false when the browser refuses to save (blocked or full).
export function saveProgress(progress: Progress, getStorage: GetStorage = browserStorage): boolean {
  return write(PROGRESS_KEY, JSON.stringify(progress), getStorage);
}

function parseProgress(saved: string): Progress | null {
  try {
    return progressSchema.parse(JSON.parse(saved));
  } catch {
    return null;
  }
}

// The next save replaces the broken text, so keep a copy that could be repaired.
function keepBrokenCopy(saved: string, getStorage: GetStorage): void {
  write(BROKEN_KEY, saved, getStorage);
}

function write(key: string, value: string, getStorage: GetStorage): boolean {
  try {
    getStorage().setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
