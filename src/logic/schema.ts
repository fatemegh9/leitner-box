import type { AppData, BoxNumber, ClozeInfo, Deck, Flashcard, Schedule, Session, SessionResult, Settings } from '../types';
import { dropCardsFromSession } from './session';
import { normalizeName } from './validation';

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isBox(v: unknown): v is BoxNumber {
  return v === 1 || v === 2 || v === 3 || v === 4 || v === 5;
}

function isTime(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

export const defaultSettings: Settings = { intervalUnit: 'days' };

export function emptyData(): AppData {
  return { decks: [], cards: [], session: null, settings: defaultSettings };
}

export function parseDeck(v: unknown): Deck | null {
  if (!isRecord(v)) return null;
  const { id, name } = v;
  if (typeof id !== 'string' || id === '' || typeof name !== 'string' || name.trim() === '') return null;
  return { id, name };
}

function parseClozeInfo(v: unknown): ClozeInfo | null | 'invalid' {
  if (v === null || v === undefined) return null;
  if (!isRecord(v)) return 'invalid';
  const { groupId, source, index } = v;
  if (typeof groupId === 'string' && typeof source === 'string' && typeof index === 'number' && Number.isInteger(index) && index >= 0) {
    return { groupId, source, index };
  }
  return 'invalid';
}

export function parseCard(v: unknown): Flashcard | null {
  if (!isRecord(v)) return null;
  const { id, deckId, question, answer, box, nextReviewAt } = v;
  const cloze = parseClozeInfo(v.cloze);
  if (
    typeof id !== 'string' || id === '' ||
    typeof deckId !== 'string' ||
    typeof question !== 'string' || question.trim() === '' ||
    typeof answer !== 'string' || answer.trim() === '' ||
    !isBox(box) ||
    !isTime(nextReviewAt) ||
    cloze === 'invalid'
  ) {
    return null;
  }
  return { id, deckId, question, answer, box, nextReviewAt, cloze };
}

function parseSchedule(v: unknown): Schedule | null {
  if (!isRecord(v)) return null;
  const { box, nextReviewAt } = v;
  if (!isBox(box) || !isTime(nextReviewAt)) return null;
  return { box, nextReviewAt };
}

function parseResult(v: unknown): SessionResult | null {
  if (!isRecord(v)) return null;
  const { cardId, correct, timedOut } = v;
  const before = parseSchedule(v.before);
  const after = parseSchedule(v.after);
  if (typeof cardId !== 'string' || typeof correct !== 'boolean' || typeof timedOut !== 'boolean' || !before || !after) {
    return null;
  }
  return { cardId, correct, timedOut, before, after };
}

function parseSession(v: unknown): Session | null {
  if (!isRecord(v)) return null;
  const { deckId, queue, position, timed, startedAt, endedAt, results } = v;
  if (
    typeof deckId !== 'string' || !Array.isArray(queue) || typeof position !== 'number' || !Number.isInteger(position) || position < 0 ||
    typeof timed !== 'boolean' || !isTime(startedAt) || !(endedAt === null || isTime(endedAt)) || !Array.isArray(results)
  ) {
    return null;
  }
  const ids: string[] = [];
  for (const id of queue) {
    if (typeof id !== 'string') return null;
    ids.push(id);
  }
  const parsedResults: SessionResult[] = [];
  for (const r of results) {
    const p = parseResult(r);
    if (!p) return null;
    parsedResults.push(p);
  }
  return { deckId, queue: ids, position: Math.min(position, ids.length), timed, startedAt, endedAt, results: parsedResults };
}

function parseSettings(v: unknown): Settings {
  if (isRecord(v) && (v.intervalUnit === 'days' || v.intervalUnit === 'minutes')) {
    return { intervalUnit: v.intervalUnit };
  }
  return defaultSettings;
}

export interface StoredParse {
  data: AppData;
  /** Number of items that had to be dropped or repaired. */
  problems: number;
}

/** Lenient parser for LocalStorage: keeps whatever is valid and counts what was dropped. */
export function parseStoredData(raw: unknown): StoredParse {
  if (!isRecord(raw)) return { data: emptyData(), problems: 1 };
  let problems = 0;
  const decks: Deck[] = [];
  const rawDecks: unknown[] = Array.isArray(raw.decks) ? raw.decks : [];
  if (!Array.isArray(raw.decks)) problems += 1;
  for (const d of rawDecks) {
    const p = parseDeck(d);
    if (p && !decks.some((x) => x.id === p.id)) decks.push(p);
    else problems += 1;
  }
  const cards: Flashcard[] = [];
  const rawCards: unknown[] = Array.isArray(raw.cards) ? raw.cards : [];
  if (!Array.isArray(raw.cards)) problems += 1;
  for (const c of rawCards) {
    const p = parseCard(c);
    if (p && decks.some((d) => d.id === p.deckId) && !cards.some((x) => x.id === p.id)) cards.push(p);
    else problems += 1;
  }
  const hasSession = raw.session !== null && raw.session !== undefined;
  let session = hasSession ? parseSession(raw.session) : null;
  if (hasSession && session === null) problems += 1;
  if (session && !decks.some((d) => d.id === session?.deckId)) session = null;
  if (session) {
    const existing = new Set(cards.map((c) => c.id));
    session = dropCardsFromSession(session, new Set(session.queue.filter((id) => !existing.has(id))));
  }
  return { data: { decks, cards, session, settings: parseSettings(raw.settings) }, problems };
}

export type ImportParse = { ok: true; decks: Deck[]; cards: Flashcard[] } | { ok: false; error: string };

/** Strict parser for imported files: any problem rejects the whole file. */
export function parseImport(raw: unknown): ImportParse {
  if (!isRecord(raw) || !Array.isArray(raw.decks) || !Array.isArray(raw.cards)) {
    return { ok: false, error: 'ساختار فایل معتبر نیست (decks و cards لازم است).' };
  }
  const decks: Deck[] = [];
  for (const d of raw.decks) {
    const p = parseDeck(d);
    if (!p) return { ok: false, error: 'یکی از مجموعه‌ها نامعتبر است.' };
    if (decks.some((x) => x.id === p.id || normalizeName(x.name) === normalizeName(p.name))) {
      return { ok: false, error: 'شناسه یا نام مجموعه‌ها تکراری است.' };
    }
    decks.push(p);
  }
  const cards: Flashcard[] = [];
  for (const c of raw.cards) {
    const p = parseCard(c);
    if (!p) return { ok: false, error: 'یکی از فلش‌کارت‌ها نامعتبر است.' };
    if (!decks.some((d) => d.id === p.deckId)) return { ok: false, error: 'فلش‌کارتی به مجموعه‌ای ناموجود اشاره می‌کند.' };
    if (cards.some((x) => x.id === p.id)) return { ok: false, error: 'شناسه فلش‌کارت‌ها تکراری است.' };
    cards.push(p);
  }
  return { ok: true, decks, cards };
}
