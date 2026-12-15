import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CardEditor } from '../components/CardEditor';
import { CardItem } from '../components/CardItem';
import { DeckNameForm } from '../components/DeckNameForm';
import { useNow } from '../hooks/useNow';
import { useStore } from '../store';

export function DeckPage() {
  const { deckId } = useParams();
  const { state, dispatch } = useStore();
  const now = useNow();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [renaming, setRenaming] = useState(false);

  const deck = state.decks.find((d) => d.id === deckId);
  if (!deck) return <p className="empty">این مجموعه وجود ندارد. <Link to="/">بازگشت به مجموعه‌ها</Link></p>;
  const cards = state.cards.filter((c) => c.deckId === deck.id);

  function removeCard(id: string, isCloze: boolean) {
    const msg = isCloze ? 'همه کارت‌های این متن جای خالی حذف شوند؟' : 'این کارت حذف شود؟';
    if (window.confirm(msg)) dispatch({ type: 'card/delete', id });
  }

  return (
    <section className="stack">
      <p><Link to="/">← مجموعه‌ها</Link></p>
      {renaming ? (
        <DeckNameForm
          initial={deck.name}
          excludeId={deck.id}
          submitLabel="ذخیره"
          onSubmit={(name) => {
            dispatch({ type: 'deck/rename', id: deck.id, name });
            setRenaming(false);
          }}
          onCancel={() => setRenaming(false)}
        />
      ) : (
        <div className="row">
          <h1>{deck.name}</h1>
          <button className="secondary" onClick={() => setRenaming(true)}>تغییر نام</button>
          <Link className="button" to={`/study/${deck.id}`}>مطالعه</Link>
          <Link className="button secondary" to={`/quiz/${deck.id}`}>آزمون نوشتاری</Link>
        </div>
      )}
      <h2>کارت جدید</h2>
      <CardEditor deckId={deck.id} />
      <h2>کارت‌ها</h2>
      {cards.length === 0 ? (
        <p className="empty">این مجموعه هنوز کارتی ندارد.</p>
      ) : (
        <ul className="list">
          {cards.map((card) =>
            editingId === card.id ? (
              <li key={card.id} className="card-item">
                <CardEditor deckId={deck.id} editing={card} onDone={() => setEditingId(null)} />
              </li>
            ) : (
              <CardItem key={card.id} card={card} now={now}>
                <button className="secondary" onClick={() => setEditingId(card.id)}>ویرایش</button>
                <button className="danger" onClick={() => removeCard(card.id, card.cloze !== null)}>حذف</button>
              </CardItem>
            ),
          )}
        </ul>
      )}
    </section>
  );
}
