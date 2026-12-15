import { fa } from '../format';
import type { Flashcard } from '../types';
import { LEVELS } from './BoxPips';

/** Mini bar chart: how many cards sit in each of the five boxes. */
export function BoxDistribution({ cards }: { cards: Flashcard[] }) {
  const counts = LEVELS.map((n) => cards.filter((c) => c.box === n).length);
  const max = Math.max(1, ...counts);
  return (
    <div className="dist" role="img" aria-label={`تعداد کارت در جعبه‌ها: ${counts.map(fa).join('، ')}`}>
      {LEVELS.map((n, i) => (
        <div key={n} className={`dist-col box-${n}`}>
          <span className="dist-count">{fa(counts[i] ?? 0)}</span>
          <span className="dist-bar" style={{ height: `${4 + ((counts[i] ?? 0) / max) * 28}px` }} />
          <span className="dist-label">{fa(n)}</span>
        </div>
      ))}
    </div>
  );
}
