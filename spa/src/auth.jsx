import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);
const storageKey = 'psyhelp-pz23-nickname';

function readNickname() {
  try {
    return sessionStorage.getItem(storageKey)?.trim().slice(0, 40) || '';
  } catch {
    return '';
  }
}

export function AuthProvider({ children }) {
  const [nickname, setNickname] = useState(readNickname);

  function signIn(value) {
    const name = value.trim().slice(0, 40);
    if (!name) return false;
    setNickname(name);
    try {
      sessionStorage.setItem(storageKey, name);
    } catch {
      // Если хранилище недоступно, вход действует до обновления страницы.
    }
    return true;
  }

  function signOut() {
    setNickname('');
    try {
      sessionStorage.removeItem(storageKey);
    } catch {
      // Состояние в памяти уже очищено.
    }
  }

  return (
    <AuthContext.Provider value={{ nickname, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
