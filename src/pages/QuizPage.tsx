import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fa } from '../format';
import { normalizeText } from '../logic/search';
import { useStore } from '../store';

interface Mistake {
  question: string;
  given: string;
  expected: string;
}

/** Independent practice: reads cards but never dispatches, so boxes and review times stay untouched. */
export function QuizPage() {
  const { deckId } = useParams();
  const { state } = useStore();
  const [cards] = useState(() => state.cards.filter((c) => c.deckId === deckId));
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState('');
  const [graded, setGraded] = useState<boolean | null>(null);
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [correct, setCorrect] = useState(0);

  const deck = state.decks.find((d) => d.id === deckId);
  if (!deck) return <p className="empty">مجموعه پیدا نشد. <Link to="/">بازگشت</Link></p>;
  if (cards.length === 0) return <p className="empty">این مجموعه کارتی برای آزمون ندارد. <Link to={`/decks/${deck.id}`}>بازگشت</Link></p>;

  const card = cards[index];
  if (!card) {
    return (
      <section className="stack">
        <h1>نتیجه آزمون</h1>
        <p>درست: {fa(correct)} — غلط: {fa(mistakes.length)}</p>
        {mistakes.length > 0 && (
          <ul className="list">
            {mistakes.map((m, i) => (
              <li key={i} className="card-item">
                <div className="card-main">
                  <div className="q">{m.question}</div>
                  <div className="error-text">پاسخ شما: {m.given === '' ? '—' : m.given}</div>
                  <div className="ok-text">پاسخ درست: {m.expected}</div>
                </div>
              </li>
            ))}
          </ul>
        )}
        <Link className="button" to={`/decks/${deck.id}`}>بازگشت به مجموعه</Link>
      </section>
    );
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!card || graded !== null) return;
    const ok = normalizeText(input) === normalizeText(card.answer);
    setGraded(ok);
    if (ok) setCorrect((n) => n + 1);
    else setMistakes((m) => [...m, { question: card.question, given: input.trim(), expected: card.answer }]);
  }

  function next() {
    setIndex((i) => i + 1);
    setInput('');
    setGraded(null);
  }

  return (
    <section className="stack">
      <p>سوال {fa(index + 1)} از {fa(cards.length)}</p>
      <div className="flash"><p className="card-text">{card.question}</p></div>
      <form className="row" onSubmit={submit}>
        <input value={input} onChange={(e) => setInput(e.target.value)} disabled={graded !== null} placeholder="پاسخ را بنویسید" aria-label="پاسخ" autoFocus />
        <button type="submit" disabled={graded !== null}>بررسی</button>
      </form>
      {graded !== null && (
        <>
          <p className={graded ? 'ok-text' : 'error-text'}>{graded ? 'درست بود!' : `نادرست. پاسخ درست: ${card.answer}`}</p>
          <div className="row"><button onClick={next}>{index + 1 === cards.length ? 'مشاهده نتیجه' : 'بعدی'}</button></div>
        </>
      )}
    </section>
  );
}
