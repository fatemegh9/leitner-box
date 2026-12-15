import type { BoxNumber, Flashcard, IntervalUnit } from '../types';

export const INTERVALS: Record<BoxNumber, number> = { 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 };
const NEXT_BOX: Record<BoxNumber, BoxNumber> = { 1: 2, 2: 3, 3: 4, 4: 5, 5: 5 };
const UNIT_MS: Record<IntervalUnit, number> = { days: 86_400_000, minutes: 60_000 };

export function nextBox(box: BoxNumber, correct: boolean): BoxNumber {
  return correct ? NEXT_BOX[box] : 1;
}

export function intervalMs(box: BoxNumber, unit: IntervalUnit): number {
  return INTERVALS[box] * UNIT_MS[unit];
}

export function review(card: Flashcard, correct: boolean, now: number, unit: IntervalUnit): Flashcard {
  const box = nextBox(card.box, correct);
  return { ...card, box, nextReviewAt: now + intervalMs(box, unit) };
}

export function isDue(card: Flashcard, now: number): boolean {
  return card.nextReviewAt <= now;
}

interface NewCardInput {
  id: string;
  deckId: string;
  question: string;
  answer: string;
  now: number;
}

/** A new card starts in box 1 and is immediately due. */
export function newCard({ id, deckId, question, answer, now }: NewCardInput): Flashcard {
  return { id, deckId, question: question.trim(), answer: answer.trim(), box: 1, nextReviewAt: now, cloze: null };
}
