import { Link, NavLink, Route, Routes } from 'react-router-dom';
import { AllCardsPage } from './pages/AllCardsPage';
import { DeckPage } from './pages/DeckPage';
import { DecksPage } from './pages/DecksPage';
import { QuizPage } from './pages/QuizPage';
import { SettingsPage } from './pages/SettingsPage';
import { StudyPage } from './pages/StudyPage';
import { useStore } from './store';

export function App() {
  const { state, warning, dismissWarning, storageFailed } = useStore();
  const active = state.session && state.session.endedAt === null ? state.session : null;
  return (
    <div className="app">
      <header className="topbar">
        <strong className="brand">
          <span className="logo" aria-hidden="true"><i /><i /><i /><i /><i /></span>
          جعبه لایتنر
        </strong>
        <nav>
          <NavLink to="/" end>مجموعه‌ها</NavLink>
          <NavLink to="/cards">همه کارت‌ها</NavLink>
          <NavLink to="/settings">تنظیمات</NavLink>
        </nav>
      </header>
      {warning && (
        <div className="banner warn" role="alert">
          <span>{warning}</span>
          <button className="link" onClick={dismissWarning}>بستن</button>
        </div>
      )}
      {storageFailed && (
        <div className="banner error" role="alert">ذخیره در LocalStorage ناموفق بود؛ تغییرات ممکن است از بین بروند.</div>
      )}
      {active && (
        <div className="banner info">
          یک جلسه مطالعه نیمه‌تمام دارید. <Link to={`/study/${active.deckId}`}>ادامه جلسه</Link>
        </div>
      )}
      <main>
        <Routes>
          <Route path="/" element={<DecksPage />} />
          <Route path="/decks/:deckId" element={<DeckPage />} />
          <Route path="/study/:deckId" element={<StudyPage />} />
          <Route path="/quiz/:deckId" element={<QuizPage />} />
          <Route path="/cards" element={<AllCardsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<p className="empty">صفحه پیدا نشد. <Link to="/">بازگشت</Link></p>} />
        </Routes>
      </main>
    </div>
  );
}
