import { useEffect, useState } from 'react';
import { fa } from '../format';
import { TIME_LIMIT_MS, WARNING_MS } from '../logic/session';
import { useStore } from '../store';
import type { Flashcard, Session } from '../types';
import { BoxPips } from './BoxPips';
import { ClozeText } from './ClozeText';

interface Props {
  session: Session;
  card: Flashcard;
}

/** Rendered with a `key` per card, so all local state (reveal, timer) restarts for every card. */
export function SessionView({ session, card }: Props) {
  const { state, dispatch } = useStore();
  const [revealed, setRevealed] = useState(false);
  const [deadline] = useState(() => Date.now() + TIME_LIMIT_MS);
  const [remaining, setRemaining] = useState(TIME_LIMIT_MS);
  const { timed } = session;
  const cardId = card.id;

  useEffect(() => {
    if (!timed) return;
    // The deadline is an absolute timestamp, so background-tab throttling cannot stretch the time.
    const tick = () => {
      const left = deadline - Date.now();
      setRemaining(Math.max(0, left));
      if (left <= 0) dispatch({ type: 'session/answer', cardId, correct: false, timedOut: true, now: Date.now() });
    };
    tick();
    const id = window.setInterval(tick, 250);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [timed, deadline, cardId, dispatch]);

  // The reducer ignores answers for any card that is not the current one, so double clicks are harmless.
  const answer = (correct: boolean) =>
    dispatch({ type: 'session/answer', cardId, correct, timedOut: false, now: Date.now() });

  const correct = session.results.filter((r) => r.correct).length;
  const wrong = session.results.length - correct;
  const warning = timed && remaining <= WARNING_MS;

  return (
    <div className="study stack">
      <div className="progress">
        <span>کارت {fa(session.position + 1)} از {fa(session.queue.length)}</span>
        <span className="ok-text">درست: {fa(correct)}</span>
        <span className="error-text">غلط: {fa(wrong)}</span>
        {timed && <span className={warning ? 'timer warning' : 'timer'}>{fa(Math.ceil(remaining / 1000))} ثانیه</span>}
      </div>
      {timed && (
        <div className="bar" aria-hidden="true">
          <div className={warning ? 'bar-fill warning' : 'bar-fill'} style={{ width: `${(remaining / TIME_LIMIT_MS) * 100}%` }} />
        </div>
      )}
      <div className={`flash box-${card.box}`}>
        <div className="flash-meta"><BoxPips box={card.box} /></div>
        {card.cloze ? (
          <ClozeText source={card.cloze.source} index={card.cloze.index} reveal={revealed} />
        ) : (
          <>
            <p className="card-text">{card.question}</p>
            {revealed && <p className="card-text answer">{card.answer}</p>}
          </>
        )}
      </div>
      {revealed ? (
        <div className="row center">
          <button className="good" onClick={() => answer(true)}>بلد بودم</button>
          <button className="danger" onClick={() => answer(false)}>بلد نبودم</button>
        </div>
      ) : (
        <div className="row center">
          <button onClick={() => setRevealed(true)}>نمایش پاسخ</button>
        </div>
      )}
      <div className="row center">
        {!timed && (
          <>
            <button className="secondary" disabled={state.undoCount === 0} onClick={() => dispatch({ type: 'session/undo' })}>بازگرداندن (Undo)</button>
            <button className="secondary" disabled={state.redo.length === 0} onClick={() => dispatch({ type: 'session/redo', now: Date.now() })}>اعمال دوباره (Redo)</button>
          </>
        )}
        <button className="secondary" onClick={() => dispatch({ type: 'session/finish', now: Date.now() })}>پایان جلسه</button>
      </div>
    </div>
  );
}
