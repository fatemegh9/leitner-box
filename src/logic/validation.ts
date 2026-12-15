import type { Deck } from '../types';

export function normalizeName(name: string): string {
  return name.trim().toLocaleLowerCase();
}

export function validateDeckName(name: string, decks: Deck[], excludeId: string | null): string | null {
  const n = normalizeName(name);
  if (n === '') return 'نام مجموعه نباید خالی باشد.';
  if (decks.some((d) => d.id !== excludeId && normalizeName(d.name) === n)) {
    return 'مجموعه‌ای با این نام وجود دارد.';
  }
  return null;
}

export function validateCardText(question: string, answer: string): string | null {
  if (question.trim() === '') return 'سوال نباید خالی باشد.';
  if (answer.trim() === '') return 'پاسخ نباید خالی باشد.';
  return null;
}
