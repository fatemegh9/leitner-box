import { useState, type FormEvent } from 'react';
import { validateDeckName } from '../logic/validation';
import { useStore } from '../store';

interface Props {
  initial?: string;
  excludeId: string | null;
  submitLabel: string;
  onSubmit: (name: string) => void;
  onCancel?: () => void;
}

export function DeckNameForm({ initial = '', excludeId, submitLabel, onSubmit, onCancel }: Props) {
  const { state } = useStore();
  const [name, setName] = useState(initial);
  const [error, setError] = useState<string | null>(null);

  function handle(e: FormEvent) {
    e.preventDefault();
    const err = validateDeckName(name, state.decks, excludeId);
    if (err) {
      setError(err);
      return;
    }
    onSubmit(name.trim());
    setName('');
    setError(null);
  }

  return (
    <form className="row" onSubmit={handle}>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="نام مجموعه" aria-label="نام مجموعه" />
      <button type="submit">{submitLabel}</button>
      {onCancel && <button type="button" className="secondary" onClick={onCancel}>انصراف</button>}
      {error && <p className="error-text" role="alert">{error}</p>}
    </form>
  );
}
