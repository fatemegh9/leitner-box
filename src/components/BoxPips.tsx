import { fa } from '../format';
import type { BoxNumber } from '../types';

export const LEVELS: readonly number[] = [1, 2, 3, 4, 5];

/** Five small steps, filled up to the card's box, tinted with that box's colour. */
export function BoxPips({ box }: { box: BoxNumber }) {
  return (
    <span className={`pips box-${box}`}>
      <span className="pips-steps" aria-hidden="true">
        {LEVELS.map((n) => <i key={n} className={n <= box ? 'on' : ''} />)}
      </span>
      جعبه {fa(box)}
    </span>
  );
}
