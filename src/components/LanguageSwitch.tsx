import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useLanguage, type Language } from '../language';
import { playLetterpress } from './letterpress';
import '../styles/LanguageSwitch.css';

const languages = [{ code: 'en', label: 'English' }, { code: 'fr', label: 'Français' }] as const;

export default function LanguageSwitch({ placement = 'inline' }: { placement?: 'header' | 'inline' }) {
  const { language, changeLanguage, t } = useLanguage();
  const [greeting, setGreeting] = useState<Language | null>(null);
  const pending = useRef<Language | null>(null);
  const stop = useRef<(() => void) | undefined>(undefined);
  const greetingTimer = useRef(0);

  useEffect(() => () => {
    stop.current?.();
    window.clearTimeout(greetingTimer.current);
  }, []);

  function select(next: Language, trigger: HTMLButtonElement) {
    if (next === pending.current || (next === language && !pending.current)) return;
    stop.current?.();
    pending.current = null;
    window.clearTimeout(greetingTimer.current);
    setGreeting(null);
    if (next === language) return;

    pending.current = next;
    stop.current = playLetterpress(trigger, next, () => {
      flushSync(() => changeLanguage(next));
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setGreeting(next);
        greetingTimer.current = window.setTimeout(() => setGreeting(null), 1130);
      }
    }, () => {
      pending.current = null;
      stop.current = undefined;
    });
  }

  return (
    <div className={`language-switch language-switch--${placement}`} role="group" aria-label={t('Language', 'Langue')}>
      {languages.map(({ code, label }) => (
        <button key={code} className="language-option" type="button" lang={code} aria-label={label}
          aria-pressed={language === code} onClick={event => select(code, event.currentTarget)}>
          {code.toUpperCase()}
        </button>
      ))}
      {greeting && <span className="language-greeting" lang={greeting} aria-hidden="true">{greeting === 'fr' ? 'Bonjour' : 'Hello'}</span>}
    </div>
  );
}
