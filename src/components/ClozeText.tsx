import { splitCloze } from '../logic/cloze';

export function ClozeText({ source, index, reveal }: { source: string; index: number; reveal: boolean }) {
  return (
    <p className="card-text">
      {splitCloze(source, index).map((p, i) =>
        p.hidden ? (
          <span key={i} className={reveal ? 'blank revealed' : 'blank'}>{reveal ? p.text : '[...]'}</span>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </p>
  );
}
