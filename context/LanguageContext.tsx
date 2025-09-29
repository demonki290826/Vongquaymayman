import React, { createContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { translations } from '../constants';

type Language = 'en' | 'de' | 'vi';
type TranslationKey = keyof typeof translations.en;

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<Language>(() => {
    const savedLang = localStorage.getItem('lang');
    return (savedLang as Language) || 'de';
  });

  useEffect(() => {
    localStorage.setItem('lang', lang);
  }, [lang]);

  const setLang = (newLang: Language) => {
    setLangState(newLang);
  };

  const t = useCallback((key: TranslationKey): string => {
    return translations[lang][key] || translations['en'][key];
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};