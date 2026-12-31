import { readLesson, type Lesson } from "../lib/schema";

// Loads every JSON file in this folder as text and checks it like a pasted lesson.
const files = import.meta.glob<string>("./*.json", { query: "?raw", import: "default", eager: true });

export const lessons: Lesson[] = Object.entries(files).map(([file, text]) => {
  const result = readLesson(text);
  if (!result.ok) throw new Error(`${file}: ${result.error}`);
  return result.lesson;
});
