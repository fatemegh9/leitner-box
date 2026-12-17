import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { SessionSummary } from '../components/SessionSummary';
import { SessionView } from '../components/SessionView';
import { fa, formatDate } from '../format';
import { buildQueue, createSession, nextReviewTime } from '../logic/session';
import { useStore } from '../store';

export function StudyPage() {
  const { deckId } = useParams();
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const [timed, setTimed] = useState(false);

  const deck = state.decks.find((d) => d.id === deckId);
  const session = state.session;
  const ownSession = session !== null && session.deckId === deckId ? session : null;
  const overdue = ownSession !== null && ownSession.endedAt === null && ownSession.position >= ownSession.queue.length;

  useEffect(() => {
    if (overdue) dispatch({ type: 'session/finish', now: Date.now() });
  }, [overdue, dispatch]);

  if (!deck) return <Navigate to="/" replace />;

  if (ownSession) {
    if (ownSession.endedAt !== null) {
      return <SessionSummary session={ownSession} onClose={() => { dispatch({ type: 'session/close' }); navigate(`/decks/${deck.id}`); }} />;
    }
    const card = state.cards.find((c) => c.id === ownSession.queue[ownSession.position]);
    if (!card) return null;
    return <SessionView key={`${ownSession.position}:${card.id}`} session={ownSession} card={card} />;
  }

  const now = Date.now();
  const queue = buildQueue(state.cards, deck.id, now);
  const next = nextReviewTime(state.cards, deck.id, now);
  const cardCount = state.cards.filter((c) => c.deckId === deck.id).length;

  function start() {
    dispatch({ type: 'session/start', session: createSession(deck?.id ?? '', buildQueue(state.cards, deck?.id ?? '', Date.now()), timed, Date.now()) });
  }

  function startAndReplace() {
    if (window.confirm('جلسه نیمه‌تمام مجموعه دیگر کنار گذاشته شود و جلسه تازه آغاز شود؟')) start();
  }

  return (
    <section className="stack">
      <p><Link to={`/decks/${deck.id}`}>← {deck.name}</Link></p>
      <h1>مطالعه: {deck.name}</h1>
      {queue.length === 0 ? (
        <p className="empty">
          {cardCount === 0
            ? 'این مجموعه هنوز کارتی ندارد.'
            : next === null
              ? 'کارتی برای مرور نیست.'
              : `کارت سررسیدشده‌ای نیست. نزدیک‌ترین مرور: ${formatDate(next)}`}
        </p>
      ) : (
        <>
          <p>{fa(queue.length)} کارت سررسیدشده آماده مرور است.</p>
          <label className="row">
            <input type="checkbox" checked={timed} onChange={(e) => setTimed(e.target.checked)} />
            حالت زمان‌دار (۱۵ ثانیه برای هر کارت)
          </label>
          {session && session.endedAt === null ? (
            <>
              <p className="hint">جلسه نیمه‌تمامی در مجموعه دیگری دارید. <Link to={`/study/${session.deckId}`}>ادامه آن</Link></p>
              <div className="row"><button onClick={startAndReplace}>شروع جلسه تازه</button></div>
            </>
          ) : (
            <div className="row"><button onClick={start}>شروع جلسه</button></div>
          )}
        </>
      )}
    </section>
  );
}
