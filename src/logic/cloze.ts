import type { Flashcard } from '../types';

const blankRe = () => /\[\[([^[\]]*)\]\]/g;

export type ClozeParse = { ok: true; blanks: string[] } | { ok: false; error: string };

export function parseCloze(text: string): ClozeParse {
  const blanks = Array.from(text.matchAll(blankRe()), (m) => (m[1] ?? '').trim());
  const rest = text.replace(blankRe(), '');
  if (rest.includes('[[') || rest.includes(']]')) {
    return { ok: false, error: 'جای خالی بسته نشده یا نامعتبر است. از قالب [[پاسخ]] استفاده کنید.' };
  }
  if (blanks.length === 0) return { ok: false, error: 'متن باید حداقل یک جای خالی به شکل [[پاسخ]] داشته باشد.' };
  if (blanks.some((b) => b === '')) return { ok: false, error: 'جای خالی نباید خالی باشد.' };
  return { ok: true, blanks };
}

export interface ClozePart {
  text: string;
  hidden: boolean;
}

/** Splits the source into plain text and the one blank (index) that this card hides. */
export function splitCloze(source: string, index: number): ClozePart[] {
  const parts: ClozePart[] = [];
  let last = 0;
  let i = -1;
  for (const m of source.matchAll(blankRe())) {
    i += 1;
    const start = m.index ?? 0;
    const inner = (m[1] ?? '').trim();
    if (i === index) {
      if (start > last) parts.push({ text: source.slice(last, start), hidden: false });
      parts.push({ text: inner, hidden: true });
    } else {
      parts.push({ text: source.slice(last, start) + inner, hidden: false });
    }
    last = start + m[0].length;
  }
  if (last < source.length) parts.push({ text: source.slice(last), hidden: false });
  return parts;
}

export function maskedQuestion(source: string, index: number): string {
  return splitCloze(source, index)
    .map((p) => (p.hidden ? '[...]' : p.text))
    .join('');
}

export type ClozeSync = { ok: true; cards: Flashcard[] } | { ok: false; error: string };

/**
 * Builds the cards of one cloze group from its source text.
 * A blank whose answer text already has a card keeps that card's id, box and review time;
 * new blanks get fresh cards; cards whose blank disappeared are simply not returned.
 */
export function syncCloze(
  existing: Flashcard[],
  deckId: string,
  groupId: string,
  rawSource: string,
  now: number,
  makeId: () => string,
): ClozeSync {
  const source = rawSource.trim();
  const parsed = parseCloze(source);
  if (!parsed.ok) return parsed;
  const pool = [...existing];
  const cards = parsed.blanks.map((answer, index): Flashcard => {
    const k = pool.findIndex((c) => c.answer === answer);
    const old = k >= 0 ? pool.splice(k, 1)[0] : undefined;
    return {
      id: old ? old.id : makeId(),
      deckId,
      question: maskedQuestion(source, index),
      answer,
      box: old ? old.box : 1,
      nextReviewAt: old ? old.nextReviewAt : now,
      cloze: { groupId, source, index },
    };
  });
  return { ok: true, cards };
}
