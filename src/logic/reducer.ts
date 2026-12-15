import type { AppData, AppState, Deck, Flashcard, Session, Settings } from '../types';
import { applyAnswer, dropCardsFromSession, redoAnswer, undoAnswer } from './session';

export type Action =
  | { type: 'deck/add'; deck: Deck }
  | { type: 'deck/rename'; id: string; name: string }
  | { type: 'deck/delete'; id: string }
  | { type: 'card/add'; card: Flashcard }
  | { type: 'card/update'; id: string; question: string; answer: string }
  | { type: 'card/delete'; id: string }
  | { type: 'cloze/set'; groupId: string; cards: Flashcard[] }
  | { type: 'session/start'; session: Session }
  | { type: 'session/answer'; cardId: string; correct: boolean; timedOut: boolean; now: number }
  | { type: 'session/undo' }
  | { type: 'session/redo'; now: number }
  | { type: 'session/finish'; now: number }
  | { type: 'session/close' }
  | { type: 'settings/set'; settings: Settings }
  | { type: 'data/replace'; decks: Deck[]; cards: Flashcard[] };

export function initState(data: AppData): AppState {
  return { ...data, undoCount: 0, redo: [] };
}

export function pickData(state: AppState): AppData {
  return { decks: state.decks, cards: state.cards, session: state.session, settings: state.settings };
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'deck/add':
      return { ...state, decks: [...state.decks, action.deck] };
    case 'deck/rename':
      return { ...state, decks: state.decks.map((d) => (d.id === action.id ? { ...d, name: action.name.trim() } : d)) };
    case 'deck/delete': {
      const dropSession = state.session?.deckId === action.id;
      return {
        ...state,
        decks: state.decks.filter((d) => d.id !== action.id),
        cards: state.cards.filter((c) => c.deckId !== action.id),
        session: dropSession ? null : state.session,
        undoCount: dropSession ? 0 : state.undoCount,
        redo: dropSession ? [] : state.redo,
      };
    }
    case 'card/add':
      return { ...state, cards: [...state.cards, action.card] };
    case 'card/update':
      return {
        ...state,
        cards: state.cards.map((c) =>
          c.id === action.id && c.cloze === null ? { ...c, question: action.question.trim(), answer: action.answer.trim() } : c,
        ),
      };
    case 'card/delete': {
      const target = state.cards.find((c) => c.id === action.id);
      if (!target) return state;
      const groupId = target.cloze?.groupId;
      const removed = new Set(
        state.cards.filter((c) => c.id === action.id || (groupId !== undefined && c.cloze?.groupId === groupId)).map((c) => c.id),
      );
      return { ...state, cards: state.cards.filter((c) => !removed.has(c.id)), session: dropCardsFromSession(state.session, removed) };
    }
    case 'cloze/set': {
      const old = state.cards.filter((c) => c.cloze?.groupId === action.groupId);
      const keptIds = new Set(action.cards.map((c) => c.id));
      const removed = new Set(old.filter((c) => !keptIds.has(c.id)).map((c) => c.id));
      const oldIds = new Set(old.map((c) => c.id));
      const updated = state.cards.filter((c) => !removed.has(c.id)).map((c) => action.cards.find((n) => n.id === c.id) ?? c);
      const added = action.cards.filter((c) => !oldIds.has(c.id));
      return { ...state, cards: [...updated, ...added], session: dropCardsFromSession(state.session, removed) };
    }
    case 'session/start':
      return { ...state, session: action.session, undoCount: 0, redo: [] };
    case 'session/answer': {
      if (!state.session) return state;
      const step = applyAnswer(state.session, state.cards, action.cardId, action.correct, action.timedOut, action.now, state.settings.intervalUnit);
      if (!step) return state;
      const ended = step.session.endedAt !== null;
      return { ...state, ...step, redo: [], undoCount: ended ? 0 : state.undoCount + 1 };
    }
    case 'session/undo': {
      if (!state.session || state.undoCount <= 0) return state;
      const step = undoAnswer(state.session, state.cards);
      if (!step) return state;
      return { ...state, session: step.session, cards: step.cards, redo: [...state.redo, step.undone], undoCount: state.undoCount - 1 };
    }
    case 'session/redo': {
      const next = state.redo[state.redo.length - 1];
      if (!state.session || !next) return state;
      const step = redoAnswer(state.session, state.cards, next, action.now);
      if (!step) return state;
      const ended = step.session.endedAt !== null;
      return { ...state, ...step, redo: ended ? [] : state.redo.slice(0, -1), undoCount: ended ? 0 : state.undoCount + 1 };
    }
    case 'session/finish':
      if (!state.session || state.session.endedAt !== null) return state;
      return { ...state, session: { ...state.session, endedAt: action.now }, undoCount: 0, redo: [] };
    case 'session/close':
      return { ...state, session: null, undoCount: 0, redo: [] };
    case 'settings/set':
      return { ...state, settings: action.settings };
    case 'data/replace':
      return { ...state, decks: action.decks, cards: action.cards, session: null, undoCount: 0, redo: [] };
  }
}
