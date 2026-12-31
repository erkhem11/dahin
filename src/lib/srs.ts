export type Box = 1 | 2 | 3 | 4 | 5;

export type Card = {
  id: string;
  box: Box;
  due: string; // local date, "YYYY-MM-DD"
};

export const DAYS_UNTIL_REVIEW: Record<Box, number> = { 1: 1, 2: 3, 3: 7, 4: 14, 5: 30 };

export function localDate(date: Date = new Date()): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDays(date: string, days: number): string {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  // Date rolls over by itself: January 32 becomes February 1.
  return localDate(new Date(year, month - 1, day + days));
}

export function newCard(id: string, today: string): Card {
  return { id, box: 1, due: addDays(today, DAYS_UNTIL_REVIEW[1]) };
}

export function isDue(card: Card, today: string): boolean {
  return card.due <= today; // YYYY-MM-DD sorts in date order
}

// Return a new card (do not change the old one) after the first answer in a session.
// Right: up one box, but box 5 stays in box 5. Wrong: back to box 1.
// The new due date counts from today, using the new box.
export function grade(card: Card, correct: boolean, today: string): Card {
  const box = correct ? (Math.min(card.box + 1, 5) as Box) : 1;
  const due = addDays(today, DAYS_UNTIL_REVIEW[box]);
  return { ...card, box, due };
}
