# Dahin: plan

Dahin (Mongolian "дахин", "again") is a small web app for learning Arduino, French and Hindi. You read a short lesson, answer questions, and the app brings back what you missed until you know it.

## Who it is for

English speakers who want to learn words, grammar and basic Arduino. The first user is Erhemee.

**Not in this app:** speaking, listening, pronunciation, accounts, a server, streaks, points, AI classmates. He uses Duolingo for speaking.

## Rules for Claude Code

1. Do one stage at a time. After each stage, stop and show: what changed, test results, and anything you were unsure about. Wait for the next prompt.
2. Keep it small. No library outside the list below without asking.
3. Write code a student can explain in an interview: short functions, clear names, few comments.
4. No API keys, tokens or private data anywhere in the project.
5. Do not push to GitHub or make anything public. Commit locally at the end of each stage.
6. Never say a test passed unless you ran it.
7. Do not invent language facts. Use the lesson content given in the prompts. If something looks wrong, say so and leave it.

## Tools

Vite, React, TypeScript (strict), Zod, Vitest. Plain CSS. It builds to static files, so it can be hosted free on GitHub Pages later.

## How learning works

**Lesson:** a few short pages. Each page explains one thing, then asks questions about it.

**Three kinds of question**
- `choice`: pick one answer
- `type`: write the answer
- `build`: put word tiles in the right order (good for grammar)

**New words:** the first time, you choose the meaning. In later reviews, you type the word yourself, which is harder and teaches more.

**Review (five boxes)**

| Box | Comes back after |
|---|---|
| 1 | 1 day |
| 2 | 3 days |
| 3 | 7 days |
| 4 | 14 days |
| 5 | 30 days |

- A new card goes into box 1, right or wrong.
- Right answer in a review: up one box. Box 5 stays in box 5.
- Wrong answer: back to box 1, and it is asked again in the same session until it is right.
- Only the first answer in a session changes the box.
- Use the local date, not UTC.

**Checking typed answers**
- Ignore capitals, extra spaces and punctuation.
- French: missing accents count as right, but show the correct spelling.
- French nouns are learned with their article. A wrong article is wrong.
- Hindi is typed in Roman letters. Common spellings count as right: aa/a, ee/i, oo/u, w/v, yeh/yah, voh/vah, nahi/nahin. "main" (I) and "mein" (in) are different words and must stay different.
- After a wrong answer, a "Count it as right" button lets the user overrule the app.

## Screens

1. **Home:** how many cards are due today, one button to start, and the lessons for each subject.
2. **Lesson:** one page at a time, with Back and Next.
3. **Review:** one card at a time, with a short explanation after each answer.
4. **Words and grammar:** search every word and grammar table from finished lessons.
5. **My words:** add your own French or Hindi words. They join the reviews.
6. **Make a lesson:** choose a subject and topic, and the app writes a prompt to copy. The user pastes it into any AI and pastes the answer back. The app checks it before adding it. This needs no API key and costs nothing extra.

Also: export and import progress as text.

## Data

- Lessons are JSON files checked with Zod. Built-in and pasted lessons use the same check.
- Progress is saved in localStorage, checked when loaded. If it is broken or blocked, the app still opens.
- Pasted lessons are untrusted. Show them as plain text only, never as HTML, and limit their size.

## First lessons

| Arduino | French | Hindi (Roman letters, script shown small) |
|---|---|---|
| 1. Digital output: blink an LED | 1. être: say who you are | 1. hoon, hai, hain: say who you are |
| 2. Buttons and INPUT_PULLUP | 2. un/une, le/la/les | 2. mera/meri and gender |
| 3. analogRead and PWM | 3. avoir and "ne ... pas" | 3. mein, par, se: where things are |

Each Arduino lesson has a small on-screen circuit to try:
1. Change the on and off times and watch the LED.
2. Hold the button and compare INPUT (unstable when not pressed) with INPUT_PULLUP (HIGH, then LOW when pressed).
3. Turn a knob and watch analogRead (0 to 1023) become a PWM value (0 to 255).

## Stages

- [x] **1. Logic:** project setup, lesson check, review boxes, answer checking, saving. Tests only, no design.
- [x] **2. Working app:** Home, Lesson and Review with the first Arduino lesson. Plain look.
- [x] **3. Content:** the other Arduino, French and Hindi lessons, and the on-screen circuits.
- [ ] **4. More screens:** Words and grammar, My words, Make a lesson, export and import.
- [ ] **5. Design:** good on a phone and laptop, dark mode, keyboard use.
- [ ] **6. GitHub:** README with screenshots, a check for secrets, automatic tests, and a live demo. Only after Erhemee says yes.

If time runs out on January 3, stages 1 to 3 plus a README are already a complete project.

## Done means

- Erhemee can finish a lesson, close the browser, and see the right cards the next day.
- All tests pass and the build has no errors.
- He can explain the review boxes and the answer checking without looking at the code.
