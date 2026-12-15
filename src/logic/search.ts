import type { Flashcard } from '../types';
import { isDue } from './leitner';

export type StatusFilter = 'all' | 'due' | 'notDue';

/** Case-insensitive; also unifies Arabic/Persian letter variants. */
export function normalizeText(s: string): string {
  return s.replace(/ي/g, 'ی').replace(/ك/g, 'ک').trim().toLocaleLowerCase();
}

export function filterCards(
  cards: Flashcard[],
  query: string,
  status: StatusFilter,
  now: number,
  deckId: string | null,
): Flashcard[] {
  const q = normalizeText(query);
  return cards.filter((c) => {
    if (deckId !== null && c.deckId !== deckId) return false;
    if (status === 'due' && !isDue(c, now)) return false;
    if (status === 'notDue' && isDue(c, now)) return false;
    if (q === '') return true;
    return normalizeText(c.question).includes(q) || normalizeText(c.answer).includes(q);
  });
}
