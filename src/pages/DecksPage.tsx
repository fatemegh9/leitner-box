import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BoxDistribution } from '../components/BoxDistribution';
import { DeckNameForm } from '../components/DeckNameForm';
import { fa } from '../format';
import { useNow } from '../hooks/useNow';
import { isDue } from '../logic/leitner';
import { useStore } from '../store';

export function DecksPage() {
  const { state, dispatch } = useStore();
  const now = useNow();
  const [renamingId, setRenamingId] = useState<string | null>(null);

  function remove(id: string, name: string) {
    if (window.confirm(`مجموعه «${name}» با همه کارت‌ها و جلسه نیمه‌تمامش حذف شود؟`)) {
      dispatch({ type: 'deck/delete', id });
    }
  }

  return (
    <section className="stack">
      <h1>مجموعه‌ها</h1>
      <DeckNameForm
        excludeId={null}
        submitLabel="ساخت مجموعه"
        onSubmit={(name) => dispatch({ type: 'deck/add', deck: { id: crypto.randomUUID(), name } })}
      />
      {state.decks.length === 0 ? (
        <p className="empty">هنوز مجموعه‌ای نساخته‌اید. از فرم بالا شروع کنید.</p>
      ) : (
        <ul className="list">
          {state.decks.map((deck) => {
            const cards = state.cards.filter((c) => c.deckId === deck.id);
            const due = cards.filter((c) => isDue(c, now)).length;
            return (
              <li key={deck.id} className="deck-item">
                {renamingId === deck.id ? (
                  <DeckNameForm
                    initial={deck.name}
                    excludeId={deck.id}
                    submitLabel="ذخیره"
                    onSubmit={(name) => {
                      dispatch({ type: 'deck/rename', id: deck.id, name });
                      setRenamingId(null);
                    }}
                    onCancel={() => setRenamingId(null)}
                  />
                ) : (
                  <>
                    <div>
                      <Link to={`/decks/${deck.id}`} className="deck-name">{deck.name}</Link>
                      <div className="meta">
                        <span>{fa(cards.length)} کارت</span>
                        <span className={due > 0 ? 'tag due' : 'tag'}>{fa(due)} آماده مرور</span>
                      </div>
                    </div>
                    <BoxDistribution cards={cards} />
                    <div className="row actions">
                      <Link className="button" to={`/study/${deck.id}`}>مطالعه</Link>
                      <button className="secondary" onClick={() => setRenamingId(deck.id)}>ویرایش</button>
                      <button className="danger" onClick={() => remove(deck.id, deck.name)}>حذف</button>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
