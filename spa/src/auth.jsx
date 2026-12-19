import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [nickname, setNickname] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await fetch('/site/session', { signal: controller.signal });
        if (!response.ok) throw new Error();
        setNickname((await response.json()).nickname);
      } catch {
        if (!controller.signal.aborted) setNickname('');
      }
    }
    refresh();
    window.addEventListener('pageshow', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      controller.abort();
      window.removeEventListener('focus', refresh);
      window.removeEventListener('pageshow', refresh);
    };
  }, []);

  if (nickname === null) return <p role="status">Загрузка…</p>;
  return <AuthContext.Provider value={{ nickname, setNickname }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
