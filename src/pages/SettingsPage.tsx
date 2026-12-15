import { useRef, useState, type ChangeEvent } from 'react';
import { parseImport } from '../logic/schema';
import { useStore } from '../store';

export function SettingsPage() {
  const { state, dispatch } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function exportJson() {
    const body = JSON.stringify({ version: 1, decks: state.decks, cards: state.cards }, null, 2);
    const url = URL.createObjectURL(new Blob([body], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'leitner-box.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importJson(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    let raw: unknown;
    try {
      raw = JSON.parse(await file.text());
    } catch {
      setMessage({ ok: false, text: 'فایل JSON معتبر نیست؛ داده فعلی تغییری نکرد.' });
      return;
    }
    const parsed = parseImport(raw);
    if (!parsed.ok) {
      setMessage({ ok: false, text: `${parsed.error} داده فعلی تغییری نکرد.` });
      return;
    }
    if (!window.confirm('با ورود فایل، همه مجموعه‌ها و کارت‌های فعلی و جلسه نیمه‌تمام جایگزین می‌شوند. ادامه می‌دهید؟')) return;
    dispatch({ type: 'data/replace', decks: parsed.decks, cards: parsed.cards });
    setMessage({ ok: true, text: 'داده‌ها با موفقیت وارد شدند.' });
  }

  return (
    <section className="stack">
      <h1>تنظیمات</h1>
      <label className="row">
        <input
          type="checkbox"
          checked={state.settings.intervalUnit === 'minutes'}
          onChange={(e) => dispatch({ type: 'settings/set', settings: { intervalUnit: e.target.checked ? 'minutes' : 'days' } })}
        />
        حالت آزمایشی: فاصله مرور بر حسب دقیقه (به جای روز)
      </label>
      <h2>خروجی و ورودی</h2>
      <div className="row">
        <button onClick={exportJson}>خروجی JSON</button>
        <button className="secondary" onClick={() => fileRef.current?.click()}>ورود از JSON</button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => void importJson(e)} />
      </div>
      {message && <p className={message.ok ? 'ok-text' : 'error-text'} role="status">{message.text}</p>}
    </section>
  );
}
