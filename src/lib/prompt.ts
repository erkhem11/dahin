import { SUBJECT_NAMES, type Subject } from "./schema";

export const MAX_TOPIC_CHARS = 100;

const SUBJECT_RULES: Record<Subject, string[]> = {
  arduino: [
    "Use only 5V parts from a normal Arduino Uno starter kit, powered by USB.",
    "Never use mains power, wall sockets, relays for mains, or anything above 5V.",
    "Always use a resistor with an LED.",
    'A page may have "circuit", an on-screen circuit: "blink" (LED on pin 13), "button" (button from pin 2 to GND) or "knob" (potentiometer on A0, LED on pin 9). Use it only when it fits the page.',
  ],
  french: ['Write nouns with their article, like "la clé". Use correct accents.'],
  hindi: [
    'Write Hindi in simple Roman letters, like "main" (I) and "mein" (in).',
    'Give every word its "script": the same word in Hindi script.',
  ],
};

export const EXAMPLE_LESSON = {
  id: "french-example",
  subject: "french",
  title: "The house",
  pages: [
    {
      title: "la and une",
      text: "maison is feminine. Use la for \"the\" and une for \"a\".",
      words: [
        { id: "la-maison", term: "la maison", meaning: "the house" },
        { id: "la-cle", term: "la clé", meaning: "the key", alsoAccept: ["la clef"] },
      ],
      tables: [{ title: "Feminine", headers: ["English", "French"], rows: [["the", "la"], ["a", "une"]] }],
      examples: [{ text: "Voici la clé.", meaning: "Here is the key." }],
      questions: [
        {
          id: "a-house",
          kind: "type",
          prompt: "Write in French: a house.",
          answer: "une maison",
          alsoAccept: [],
          explanation: "maison is feminine, so \"a\" is une.",
        },
        {
          id: "the-house",
          kind: "choice",
          prompt: "Which one means \"the house\"?",
          options: ["le maison", "la maison", "une maison"],
          answer: "la maison",
          explanation: "la means \"the\" for a feminine word.",
        },
        {
          id: "here-is-key",
          kind: "build",
          prompt: "Make the sentence: Here is the key.",
          tiles: ["clé", "le", "Voici", "la"],
          answer: ["Voici", "la", "clé"],
          explanation: "clé is feminine, so it is la clé.",
        },
      ],
    },
  ],
};

const FORMAT = [
  "Lesson: id, subject, title, pages.",
  "Page: title, text, questions (at least 1). Optional: words, tables, examples, code (text).",
  "Word: id, term, meaning. Optional: alsoAccept (list of other correct spellings), script (Hindi script).",
  "Table: title, headers, rows. Every row has one cell for each header.",
  "Example: text, meaning.",
  "Every question: id, kind, prompt, answer, explanation. Optional: code.",
  'kind "choice": also options, 2 to 6 different ones. answer is exactly one of the options.',
  'kind "type": the learner types the answer. Optional: alsoAccept. Keep the answer short.',
  'kind "build": also tiles, 2 to 20 of them. answer is a list of at least 2 tiles in the right order. Add one or two wrong tiles.',
  "Every id uses only a-z, 0-9 and hyphens. Word ids are all different, and question ids are all different.",
  "All texts are plain text. No HTML and no Markdown.",
];

export function lessonPrompt(subject: Subject, topic: string, lessonId: string): string {
  const name = SUBJECT_NAMES[subject];
  const rules = [
    "Write for a beginner. Use simple English and short sentences.",
    "Make 2 to 4 pages. Each page explains one thing and then asks 2 or 3 questions about it.",
    "No speaking, listening or pronunciation tasks.",
    "Only use facts you are sure are correct. Leave out anything you are not sure about.",
    "Every question must be answerable from the lesson, and only one answer may be right.",
    ...SUBJECT_RULES[subject],
  ];

  return [
    `Make a short ${name} lesson for an English speaker. Topic: ${topic.trim()}`,
    `RULES\n${bullets(rules)}`,
    `FORMAT\nAnswer with one JSON object and nothing else.\n${bullets(FORMAT)}`,
    `Use exactly this id: "${lessonId}"\nUse exactly this subject: "${subject}"`,
    `EXAMPLE (it shows the format only, with one page)\n${JSON.stringify(EXAMPLE_LESSON, null, 1)}`,
  ].join("\n\n");
}

function bullets(lines: string[]): string {
  return lines.map((line) => `- ${line}`).join("\n");
}

// "La météo" becomes "french-la-meteo", or "french-la-meteo-2" when that is taken.
export function newLessonId(subject: Subject, topic: string, usedIds: string[]): string {
  const slug = topic
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 40)
    .replace(/^-|-$/g, "");
  const base = `${subject}-${slug || "lesson"}`;

  let id = base;
  for (let number = 2; usedIds.includes(id); number++) id = `${base}-${number}`;
  return id;
}
