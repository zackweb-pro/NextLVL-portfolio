import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import HeroSection from './components/HeroSection';
import LoadingScreen from './components/LoadingScreen';
import { initialLanguage, LanguageContext, portfolioTitle, rememberLanguage, type Language } from './language';
import './styles/global.css';
import './styles/Theme.css';

type Theme = 'light' | 'dark';

function App() {
  const [theme, setTheme] = useState<Theme>(() => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  const requestedTheme = useRef(theme);
  const followsSystem = useRef(true);
  const [showContent, setShowContent] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [language, setLanguage] = useState(initialLanguage);

  const changeLanguage = useCallback((next: Language) => {
    rememberLanguage(next);
    setLanguage(next);
  }, []);
  const locale = useMemo(() => ({ language, changeLanguage }), [language, changeLanguage]);

  useLayoutEffect(() => {
    document.documentElement.lang = language;
    document.title = portfolioTitle(language);
  }, [language]);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#151412' : '#f4f1ec');
  }, [theme]);

  const changeTheme = useCallback((next: Theme) => {
    if (requestedTheme.current === next) return;
    requestedTheme.current = next;

    const apply = () => {
      if (requestedTheme.current === next) setTheme(next);
    };

    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      apply();
      return;
    }

    // Capture both the React state and document palette in the same frame.
    document.startViewTransition(() => flushSync(apply));
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('zo-theme');
      followsSystem.current = saved !== 'light' && saved !== 'dark';
    } catch { /* Follow the system if storage is unavailable. */ }

    const preference = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => {
      if (followsSystem.current) changeTheme(preference.matches ? 'dark' : 'light');
    };
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, [changeTheme]);

  const toggleTheme = () => {
    const next = requestedTheme.current === 'light' ? 'dark' : 'light';
    followsSystem.current = false;
    changeTheme(next);
    try { localStorage.setItem('zo-theme', next); } catch { /* Keep the choice for this visit. */ }
  };

  return (
    <LanguageContext.Provider value={locale}>
      <div className="app">
        {!showContent && <LoadingScreen onComplete={() => setShowContent(true)} />}
        {showContent && <HeroSection theme={theme} toggleTheme={toggleTheme} />}
      </div>
    </LanguageContext.Provider>
  );
}

export default App;
