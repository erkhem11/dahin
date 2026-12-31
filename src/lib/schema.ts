import { z } from "zod";

const MAX_LESSON_CHARS = 100_000;

const text = z.string().trim().min(1, "must not be empty").max(5_000, "is too long");

const id = z.string().max(60).regex(/^[a-z0-9-]+$/, "use only a-z, 0-9 and hyphens");

const wordSchema = z.object({
  id, // unique among the words of the lesson
  term: text, // French nouns include the article: "une pomme"
  meaning: text,
  script: text.optional(), // Hindi script, shown small
  alsoAccept: z.array(text).default([]),
});

const tableSchema = z
  .object({
    title: text,
    headers: z.array(text).min(1),
    rows: z.array(z.array(text)).min(1),
  })
  .refine((table) => table.rows.every((row) => row.length === table.headers.length), {
    message: "every row needs one cell per header",
    path: ["rows"],
  });

const exampleSchema = z.object({ text, meaning: text });

const questionBase = {
  id, // unique in the lesson, because progress is saved under it
  prompt: text,
  code: text.optional(),
};

const choiceSchema = z
  .object({
    ...questionBase,
    kind: z.literal("choice"),
    options: z.array(text).min(2).max(6),
    answer: text,
    explanation: text,
  })
  .refine((q) => new Set(q.options).size === q.options.length, {
    message: "options must all be different",
    path: ["options"],
  })
  .refine((q) => q.options.includes(q.answer), {
    message: "must be one of the options",
    path: ["answer"],
  });

const typeSchema = z.object({
  ...questionBase,
  kind: z.literal("type"),
  answer: text,
  alsoAccept: z.array(text).default([]),
  explanation: text,
});

const buildSchema = z
  .object({
    ...questionBase,
    kind: z.literal("build"),
    tiles: z.array(text).min(2).max(20), // may include extra, wrong tiles
    answer: z.array(text).min(2),
    explanation: text,
  })
  .refine((q) => hasAllTiles(q.tiles, q.answer), {
    message: "uses a word that is missing from the tiles",
    path: ["answer"],
  });

function hasAllTiles(tiles: string[], answer: string[]): boolean {
  const count = (list: string[], tile: string) => list.filter((t) => t === tile).length;
  return answer.every((tile) => count(answer, tile) <= count(tiles, tile));
}

const questionSchema = z.discriminatedUnion("kind", [choiceSchema, typeSchema, buildSchema]);

const circuitSchema = z.enum(["blink", "button", "knob"]);

const pageSchema = z.object({
  title: text,
  text,
  words: z.array(wordSchema).default([]),
  tables: z.array(tableSchema).default([]),
  examples: z.array(exampleSchema).default([]),
  code: text.optional(),
  circuit: circuitSchema.optional(),
  questions: z.array(questionSchema).min(1),
});

export const subjectSchema = z.enum(["arduino", "french", "hindi"]);

export const lessonSchema = z
  .object({
    id,
    subject: subjectSchema,
    title: text,
    pages: z.array(pageSchema).min(1).max(20),
  })
  .superRefine((lesson, context) => {
    for (const list of ["words", "questions"] as const) {
      const seen = new Set<string>();
      lesson.pages.forEach((page, p) => {
        page[list].forEach((item, i) => {
          if (seen.has(item.id)) {
            const path = ["pages", p, list, i, "id"];
            context.addIssue({ code: "custom", path, message: `"${item.id}" is used twice` });
          }
          seen.add(item.id);
        });
      });
    }
  });

const shortText = z.string().trim().min(1, "must not be empty").max(200, "is too long");

export const myWordSchema = z.object({
  id: z.string().regex(/^my:\d+$/), // also its card id. Lesson ids cannot contain ":", so it never clashes.
  subject: z.enum(["french", "hindi"]),
  term: shortText,
  meaning: shortText,
  script: shortText.optional(),
});

export type MyWord = z.infer<typeof myWordSchema>;
export type Subject = z.infer<typeof subjectSchema>;
export const SUBJECT_NAMES: Record<Subject, string> = { arduino: "Arduino", french: "French", hindi: "Hindi" };
export type Word = z.infer<typeof wordSchema>;
export type Circuit = z.infer<typeof circuitSchema>;
export type Page = z.infer<typeof pageSchema>;
export type Question = z.infer<typeof questionSchema>;
export type Lesson = z.infer<typeof lessonSchema>;
export type LessonResult = { ok: true; lesson: Lesson } | { ok: false; error: string };

export function readLesson(pasted: string): LessonResult {
  if (pasted.length > MAX_LESSON_CHARS) {
    return fail(`This lesson is too long. The limit is ${MAX_LESSON_CHARS} characters.`);
  }

  // AIs often wrap JSON in ``` or a sentence, so keep only the { ... } part.
  const start = pasted.indexOf("{");
  const end = pasted.lastIndexOf("}");
  if (start === -1 || end < start) {
    return fail("No lesson found. Paste the whole answer, from the first { to the last }.");
  }

  let data: unknown;
  try {
    data = JSON.parse(pasted.slice(start, end + 1));
  } catch {
    return fail("This is not valid JSON. Part of the answer may be missing, so copy it again.");
  }

  const result = lessonSchema.safeParse(data);
  if (result.success) return { ok: true, lesson: result.data };

  const issue = result.error.issues[0];
  return fail(issue ? `${describePath(issue.path)}: ${issue.message}` : "This lesson is not valid.");
}

function fail(error: string): LessonResult {
  return { ok: false, error };
}

// ["pages", 0, "title"] becomes "pages 1 > title"
function describePath(path: PropertyKey[]): string {
  if (path.length === 0) return "Lesson";
  return path
    .map((part) => (typeof part === "number" ? ` ${part + 1}` : ` > ${String(part)}`))
    .join("")
    .slice(3);
}
