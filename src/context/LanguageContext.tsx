import React, { createContext, useState, useEffect, ReactNode, useCallback, FC } from 'react';
import { translations } from '../constants';

type Language = 'en' | 'fr' | 'vi';
type TranslationKey = keyof typeof translations.en;

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// FIX: Explicitly typed LanguageProvider as a React.FC to resolve a TypeScript error.
export const LanguageProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    const userLang = localStorage.getItem('lang');
    if (userLang && ['en', 'fr', 'vi'].includes(userLang)) {
        return userLang as Language;
    }
    const defaultLang = localStorage.getItem('default_lang');
    if (defaultLang && ['en', 'fr', 'vi'].includes(defaultLang)) {
        return defaultLang as Language;
    }
    return 'vi';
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
