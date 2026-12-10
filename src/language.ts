import { createContext, useContext } from 'react';
import frenchCopy from './data/fr.json';
import frenchProjects from './data/fr-projects.json';

export type Language = 'en' | 'fr';
export const LanguageContext = createContext<{ language: Language; changeLanguage: (language: Language) => void }>({
  language: 'en',
  changeLanguage: () => {},
});
const languageKey = 'zo-language';
const translations: Record<string, string> = { ...frenchProjects, ...frenchCopy };

export function initialLanguage(): Language {
  try { return localStorage.getItem(languageKey) === 'fr' ? 'fr' : 'en'; }
  catch { return 'en'; }
}

export function rememberLanguage(language: Language) {
  try { localStorage.setItem(languageKey, language); } catch { /* Use the choice for this visit. */ }
}

export function portfolioTitle(language: Language) {
  return language === 'fr' ? 'Zakaria Oumghar — Ingénieur logiciel' : 'Zakaria Oumghar — Software Engineer';
}

export function useLanguage() {
  const { language, changeLanguage } = useContext(LanguageContext);
  return {
    language,
    changeLanguage,
    t: (english: string, french?: string) => language === 'fr' ? french ?? translations[english] ?? english : english,
  };
}
