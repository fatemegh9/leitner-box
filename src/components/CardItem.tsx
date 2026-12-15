import type { ReactNode } from 'react';
import { formatDate } from '../format';
import { isDue } from '../logic/leitner';
import type { Flashcard } from '../types';
import { BoxPips } from './BoxPips';

interface Props {
  card: Flashcard;
  now: number;
  deckName?: string;
  children?: ReactNode;
}

export function CardItem({ card, now, deckName, children }: Props) {
  const due = isDue(card, now);
  return (
    <li className={`card-item box-${card.box}`}>
      <div className="card-main">
        <div className="q">{card.question}</div>
        <div className="a">{card.answer}</div>
        <div className="meta">
          {deckName && <span className="tag">{deckName}</span>}
          {card.cloze && <span className="tag">جای خالی</span>}
          <BoxPips box={card.box} />
          <span className={due ? 'tag due' : 'tag'}>{due ? 'سررسیدشده' : `مرور: ${formatDate(card.nextReviewAt)}`}</span>
        </div>
      </div>
      {children && <div className="row actions">{children}</div>}
    </li>
  );
}
