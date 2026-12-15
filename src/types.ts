export type BoxNumber = 1 | 2 | 3 | 4 | 5;
export type IntervalUnit = 'days' | 'minutes';

export interface Deck {
  id: string;
  name: string;
}

/** Present only on cloze cards: the shared source text and which blank this card hides. */
export interface ClozeInfo {
  groupId: string;
  source: string;
  index: number;
}

export interface Flashcard {
  id: string;
  deckId: string;
  question: string;
  answer: string;
  box: BoxNumber;
  nextReviewAt: number;
  cloze: ClozeInfo | null;
}

export interface Settings {
  intervalUnit: IntervalUnit;
}

export interface Schedule {
  box: BoxNumber;
  nextReviewAt: number;
}

export interface SessionResult {
  cardId: string;
  correct: boolean;
  timedOut: boolean;
  before: Schedule;
  after: Schedule;
}

export interface Session {
  deckId: string;
  queue: string[];
  position: number;
  timed: boolean;
  startedAt: number;
  endedAt: number | null;
  results: SessionResult[];
}

/** Everything that is persisted in LocalStorage. */
export interface AppData {
  decks: Deck[];
  cards: Flashcard[];
  session: Session | null;
  settings: Settings;
}

/** Persisted data plus in-memory undo/redo bookkeeping (cleared on reload). */
export interface AppState extends AppData {
  undoCount: number;
  redo: SessionResult[];
}
