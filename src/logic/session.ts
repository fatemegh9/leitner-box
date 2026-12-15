import type { Flashcard, IntervalUnit, Session, SessionResult } from '../types';
import { isDue, review } from './leitner';

export const TIME_LIMIT_MS = 15_000;
export const WARNING_MS = 5_000;

export function buildQueue(cards: Flashcard[], deckId: string, now: number): Flashcard[] {
  return cards.filter((c) => c.deckId === deckId && isDue(c, now)).sort((a, b) => a.nextReviewAt - b.nextReviewAt);
}

export function nextReviewTime(cards: Flashcard[], deckId: string, now: number): number | null {
  const times = cards.filter((c) => c.deckId === deckId && !isDue(c, now)).map((c) => c.nextReviewAt);
  return times.length === 0 ? null : Math.min(...times);
}

export function createSession(deckId: string, queue: Flashcard[], timed: boolean, now: number): Session {
  return { deckId, cardIds: queue.map((c) => c.id), index: 0, timed, startedAt: now, endedAt: null, results: [] };
}

/** Removes cards (deleted elsewhere) from a running session and keeps the position consistent. */
export function dropCardsFromSession(session: Session | null, ids: Set<string>): Session | null {
  if (!session || ids.size === 0) return session;
  const index = session.cardIds.slice(0, session.index).filter((id) => !ids.has(id)).length;
  return { ...session, cardIds: session.cardIds.filter((id) => !ids.has(id)), index };
}

interface Step {
  session: Session;
  cards: Flashcard[];
}

const replaceCard = (cards: Flashcard[], updated: Flashcard): Flashcard[] =>
  cards.map((c) => (c.id === updated.id ? updated : c));

/** Returns null when the answer must be ignored (stale / duplicate / session over). */
export function applyAnswer(
  session: Session,
  cards: Flashcard[],
  cardId: string,
  correct: boolean,
  timedOut: boolean,
  now: number,
  unit: IntervalUnit,
): Step | null {
  if (session.endedAt !== null || session.cardIds[session.index] !== cardId) return null;
  const card = cards.find((c) => c.id === cardId);
  if (!card) return null;
  const updated = review(card, correct, now, unit);
  const result: SessionResult = {
    cardId,
    correct,
    timedOut,
    boxBefore: card.box,
    boxAfter: updated.box,
    reviewBefore: card.nextReviewAt,
    reviewAfter: updated.nextReviewAt,
  };
  return advance(session, replaceCard(cards, updated), result, now);
}

function advance(session: Session, cards: Flashcard[], result: SessionResult, now: number): Step {
  const index = session.index + 1;
  const ended = index >= session.cardIds.length;
  return {
    session: { ...session, index, results: [...session.results, result], endedAt: ended ? now : null },
    cards,
  };
}

export function undoAnswer(session: Session, cards: Flashcard[]): (Step & { undone: SessionResult }) | null {
  if (session.timed || session.endedAt !== null) return null;
  const last = session.results[session.results.length - 1];
  if (!last || session.cardIds[session.index - 1] !== last.cardId) return null;
  const card = cards.find((c) => c.id === last.cardId);
  if (!card) return null;
  const restored: Flashcard = { ...card, box: last.boxBefore, nextReviewAt: last.reviewBefore };
  return {
    session: { ...session, index: session.index - 1, results: session.results.slice(0, -1) },
    cards: replaceCard(cards, restored),
    undone: last,
  };
}

export function redoAnswer(session: Session, cards: Flashcard[], result: SessionResult, now: number): Step | null {
  if (session.timed || session.endedAt !== null || session.cardIds[session.index] !== result.cardId) return null;
  const card = cards.find((c) => c.id === result.cardId);
  if (!card) return null;
  const updated: Flashcard = { ...card, box: result.boxAfter, nextReviewAt: result.reviewAfter };
  return advance(session, replaceCard(cards, updated), result, now);
}

export interface Summary {
  total: number;
  correct: number;
  wrong: number;
  unanswered: number;
  percent: number;
  durationMs: number;
  changedBox: number;
  timedOut: number;
}

export function summarize(session: Session, now: number): Summary {
  const r = session.results;
  const correct = r.filter((x) => x.correct).length;
  return {
    total: session.cardIds.length,
    correct,
    wrong: r.length - correct,
    unanswered: Math.max(0, session.cardIds.length - r.length),
    percent: r.length === 0 ? 0 : Math.round((correct / r.length) * 100),
    durationMs: (session.endedAt ?? now) - session.startedAt,
    changedBox: r.filter((x) => x.boxBefore !== x.boxAfter).length,
    timedOut: r.filter((x) => x.timedOut).length,
  };
}
