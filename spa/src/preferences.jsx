import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { messages } from './messages';
import { readStored, writeStored } from './storage';

const PreferencesContext = createContext(null);
const storageKey = 'psyhelp-pz24-preferences';

function readPreferences() {
  const saved = readStored(storageKey, null);
  return {
    theme: saved?.theme === 'dark' ? 'dark' : 'light',
    language: saved?.language === 'en' ? 'en' : 'ru',
  };
}

export function PreferencesProvider({ children }) {
  const [{ theme, language }, setPreferences] = useState(readPreferences);
  const toggleTheme = useCallback(() => {
    setPreferences((current) => ({
      ...current,
      theme: current.theme === 'light' ? 'dark' : 'light',
    }));
  }, []);
  const setLanguage = useCallback((language) => {
    if (!Object.hasOwn(messages, language)) return;
    setPreferences((current) => current.language === language ? current : { ...current, language });
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = language;
    writeStored(storageKey, { theme, language });
  }, [theme, language]);

  const value = useMemo(() => ({
    theme, language, toggleTheme, setLanguage, copy: messages[language],
  }), [theme, language, toggleTheme, setLanguage]);

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  return useContext(PreferencesContext);
}
