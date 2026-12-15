import { useMemo, useState } from 'react';
import { CardItem } from '../components/CardItem';
import { fa } from '../format';
import { useNow } from '../hooks/useNow';
import { filterCards, type StatusFilter } from '../logic/search';
import { useStore } from '../store';

export function AllCardsPage() {
  const { state } = useStore();
  const now = useNow();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [deckId, setDeckId] = useState('');

  // The filtered list is derived on every render; the source list in the store is never modified.
  const visible = useMemo(
    () => filterCards(state.cards, query, status, now, deckId === '' ? null : deckId),
    [state.cards, query, status, now, deckId],
  );
  const deckName = (id: string) => state.decks.find((d) => d.id === id)?.name ?? '';

  function onStatusChange(value: string) {
    if (value === 'all' || value === 'due' || value === 'notDue') setStatus(value);
  }

  return (
    <section className="stack">
      <h1>همه کارت‌ها</h1>
      <div className="row filters">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="جست‌وجو در سوال و پاسخ" aria-label="جست‌وجو" />
        <select value={status} onChange={(e) => onStatusChange(e.target.value)} aria-label="وضعیت مرور">
          <option value="all">همه</option>
          <option value="due">سررسیدشده</option>
          <option value="notDue">سررسیدنشده</option>
        </select>
        <select value={deckId} onChange={(e) => setDeckId(e.target.value)} aria-label="مجموعه">
          <option value="">همه مجموعه‌ها</option>
          {state.decks.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>
      <p className="hint">{fa(visible.length)} از {fa(state.cards.length)} کارت</p>
      {state.cards.length === 0 ? (
        <p className="empty">هنوز کارتی ندارید.</p>
      ) : visible.length === 0 ? (
        <p className="empty">کارتی با این جست‌وجو و فیلتر پیدا نشد.</p>
      ) : (
        <ul className="list">
          {visible.map((c) => <CardItem key={c.id} card={c} now={now} deckName={deckName(c.deckId)} />)}
        </ul>
      )}
    </section>
  );
}
