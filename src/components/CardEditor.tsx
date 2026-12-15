import { useState, type FormEvent } from 'react';
import { syncCloze } from '../logic/cloze';
import { newCard } from '../logic/leitner';
import { validateCardText } from '../logic/validation';
import { useStore } from '../store';
import type { Flashcard } from '../types';

interface Props {
  deckId: string;
  editing?: Flashcard;
  onDone?: () => void;
}

type Kind = 'basic' | 'cloze';

export function CardEditor({ deckId, editing, onDone }: Props) {
  const { state, dispatch } = useStore();
  const editingCloze = editing?.cloze ?? null;
  const [kind, setKind] = useState<Kind>(editingCloze ? 'cloze' : 'basic');
  const [question, setQuestion] = useState(editing && !editing.cloze ? editing.question : '');
  const [answer, setAnswer] = useState(editing && !editing.cloze ? editing.answer : '');
  const [source, setSource] = useState(editingCloze?.source ?? '');
  const [error, setError] = useState<string | null>(null);

  function finish() {
    setQuestion('');
    setAnswer('');
    setSource('');
    setError(null);
    onDone?.();
  }

  function saveBasic() {
    const err = validateCardText(question, answer);
    if (err) return setError(err);
    if (editing) dispatch({ type: 'card/update', id: editing.id, question, answer });
    else dispatch({ type: 'card/add', card: newCard({ id: crypto.randomUUID(), deckId, question, answer, now: Date.now() }) });
    finish();
  }

  function saveCloze() {
    const groupId = editingCloze?.groupId ?? crypto.randomUUID();
    const existing = state.cards.filter((c) => c.cloze?.groupId === groupId);
    const res = syncCloze(existing, deckId, groupId, source, Date.now(), () => crypto.randomUUID());
    if (!res.ok) return setError(res.error);
    dispatch({ type: 'cloze/set', groupId, cards: res.cards });
    finish();
  }

  function handle(e: FormEvent) {
    e.preventDefault();
    if (kind === 'basic') saveBasic();
    else saveCloze();
  }

  return (
    <form className="card-editor stack" onSubmit={handle}>
      {!editing && (
        <div className="row">
          <label><input type="radio" checked={kind === 'basic'} onChange={() => setKind('basic')} /> کارت معمولی</label>
          <label><input type="radio" checked={kind === 'cloze'} onChange={() => setKind('cloze')} /> کارت جای خالی</label>
        </div>
      )}
      {kind === 'basic' ? (
        <>
          <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="سوال" aria-label="سوال" />
          <input value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="پاسخ" aria-label="پاسخ" />
        </>
      ) : (
        <>
          <textarea
            value={source}
            onChange={(e) => setSource(e.target.value)}
            rows={3}
            placeholder="پایتخت ایران [[تهران]] است"
            aria-label="متن جای خالی"
          />
          {editingCloze && <p className="hint">فقط جای خالی‌های تازه کارت جدید می‌گیرند؛ وضعیت بقیه کارت‌ها حفظ می‌شود.</p>}
        </>
      )}
      {error && <p className="error-text" role="alert">{error}</p>}
      <div className="row">
        <button type="submit">{editing ? 'ذخیره' : 'افزودن کارت'}</button>
        {editing && <button type="button" className="secondary" onClick={onDone}>انصراف</button>}
      </div>
    </form>
  );
}
