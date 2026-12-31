import type { Lesson, Page, Subject } from "./schema";
import type { Progress } from "./store";

type Table = Page["tables"][number];
export type WordEntry = {
  id: string; // the card id
  subject: Subject;
  term: string;
  meaning: string;
  script?: string;
  alsoAccept: string[];
  from: string; // the lesson title, or "My words"
};
export type TableEntry = { id: string; subject: Subject; table: Table; from: string };
export type Library = { words: WordEntry[]; tables: TableEntry[] };

// Everything from finished lessons, plus my own words.
export function buildLibrary(progress: Progress, lessons: Lesson[]): Library {
  const myWords = progress.myWords.map((word) => ({ ...word, alsoAccept: [], from: "My words" }));
  const library: Library = { words: myWords, tables: [] };
  const mine = new Set(progress.myLessons);

  for (const lesson of lessons.filter((each) => progress.finishedLessons.includes(each.id))) {
    const from = mine.has(lesson) ? `${lesson.title} (made with AI)` : lesson.title;
    const { subject } = lesson;
    lesson.pages.forEach((page, p) => {
      for (const word of page.words) {
        library.words.push({ ...word, id: `${lesson.id}/word/${word.id}`, subject, from });
      }
      page.tables.forEach((table, t) => {
        library.tables.push({ id: `${lesson.id}/table/${p}-${t}`, subject, table, from });
      });
    });
  }
  return library;
}

export function searchLibrary(library: Library, query: string, subject: Subject | "all"): Library {
  const wanted = plain(query.trim());
  const matches = (entrySubject: Subject, texts: string[]) =>
    (subject === "all" || subject === entrySubject) &&
    texts.some((text) => plain(text).includes(wanted));

  return {
    words: library.words.filter((word) =>
      matches(word.subject, [word.term, word.meaning, word.script ?? "", ...word.alsoAccept]),
    ),
    tables: library.tables.filter(({ subject: tableSubject, table }) =>
      matches(tableSubject, [table.title, ...table.headers, ...table.rows.flat()]),
    ),
  };
}

// Only removes accents from Latin letters. Hindi vowel signs must stay.
function plain(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/œ/g, "oe")
    .replace(/’/g, "'");
}
