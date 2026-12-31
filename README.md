# Dahin

Dahin is a small web app for learning Arduino, French and Hindi. You read a short lesson, answer questions about it, and the app brings the questions back later so you remember them. The name is the Mongolian word "дахин", which means "again".

**Try it:** https://erkhem11.github.io/dahin/

I am Erkhembileg, a master's student in software engineering at TRU. I made Dahin because I wanted to learn these three things myself, with short lessons and regular reviews.

| Light | Dark |
|---|---|
| ![Home screen in light mode, with five review boxes and the lessons](docs/screenshots/home-1280-light.png) | ![Home screen in dark mode](docs/screenshots/home-1280-dark.png) |

<img src="docs/screenshots/review-360-light.png" width="280" alt="A review on a phone. The answer mein was wrong, and the app shows main.">

The progress in the screenshots is made up.

## What it does

- Nine short lessons: three each for Arduino, French and Hindi.
- Three kinds of question: choose an answer, type an answer, or put words or lines of code in order.
- Three small circuits to try on the screen: a blinking LED, a button and a knob.
- A search for the words and grammar tables from lessons you finished.
- Your own French and Hindi words, which join the reviews.
- A prompt you can copy into any AI to make a new lesson. The app checks the format of the answer and shows you the lesson before you add it. It cannot check if the facts are right.
- A backup of your progress as text.

It does not teach speaking or listening.

## The five review boxes

When you finish a lesson, its words and questions become cards in box 1. Each box has a waiting time:

| Box | Comes back after |
|---|---|
| 1 | 1 day |
| 2 | 3 days |
| 3 | 7 days |
| 4 | 14 days |
| 5 | 30 days |

- A right answer moves the card up one box. Box 5 stays in box 5.
- A wrong answer moves the card back to box 1. You see it again in the same review until you get it right.
- Only your first answer in a review moves the card.

The code for this is in [`src/lib/srs.ts`](src/lib/srs.ts) and [`src/lib/session.ts`](src/lib/session.ts).

## How typed answers are checked

- **All subjects:** capitals and extra spaces do not matter.
- **French:** missing accents are accepted, but the app shows the correct spelling. A wrong article is wrong, so "un maison" is not "une maison".
- **Hindi:** you type in Roman letters, and common spellings are accepted, like "nahi" and "nahin". "main" (I) and "mein" (in) are different words, so they stay different.
- **Arduino:** missing brackets or commas and wrong capitals are accepted, but the app shows the correct code. Signs like `=` and `_` must be right.

If the app is wrong in a review, you can press "Count it as right". The code is in [`src/lib/check.ts`](src/lib/check.ts).

## Run it

You need [Node.js](https://nodejs.org/). I use version 26.

```sh
npm ci
npm run dev
```

Then open the address it prints. It ends with `/dahin/`.

Run the tests and the build:

```sh
npm test
npm run build
```

## How it is built

React, TypeScript, Zod, Vitest and plain CSS, with Vite to build it. There is no server and no account. Your progress stays in your browser, so clearing the browser's data deletes it. Use the backup if you want to keep it.

Lessons are JSON files in [`src/lessons`](src/lessons). Zod checks every lesson, also the ones you paste in.

## How I made it

I planned the app and built it with Claude Code, an AI coding tool. The plan is in [`PLAN.md`](PLAN.md).

The lessons were written with AI help. No French or Hindi speaker has checked them yet, so they may have mistakes.

## Licence

The code is under the [MIT licence](LICENSE). The Mukta font is by Girish Dalvi and Ek Type, under the [SIL Open Font License](public/mukta-font-license.txt).
