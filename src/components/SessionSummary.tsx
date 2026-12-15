import { fa, formatDuration } from '../format';
import { summarize } from '../logic/session';
import type { Session } from '../types';

export function SessionSummary({ session, onClose }: { session: Session; onClose: () => void }) {
  const s = summarize(session, Date.now());
  return (
    <div className="stack summary">
      <h1>نتیجه جلسه</h1>
      <div className="score">
        <span className="score-value">{fa(s.percent)}٪</span>
        <span className="score-label">درصد موفقیت</span>
      </div>
      <dl className="stats">
        <div className="good"><dt>پاسخ درست</dt><dd>{fa(s.correct)}</dd></div>
        <div className="bad"><dt>پاسخ غلط</dt><dd>{fa(s.wrong)}</dd></div>
        <div><dt>مدت جلسه</dt><dd>{formatDuration(s.durationMs)}</dd></div>
        <div><dt>کارت‌هایی که جعبه‌شان عوض شد</dt><dd>{fa(s.changedBox)}</dd></div>
        {session.timed && <div><dt>کارت‌هایی که زمانشان تمام شد</dt><dd>{fa(s.timedOut)}</dd></div>}
        {s.unanswered > 0 && <div><dt>بدون پاسخ ماند</dt><dd>{fa(s.unanswered)}</dd></div>}
      </dl>
      <div className="row"><button onClick={onClose}>بستن</button></div>
    </div>
  );
}
