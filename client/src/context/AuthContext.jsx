import { useCallback, useMemo, useState } from 'react';
import AuthContext from './AuthContextValue.js';

function readStoredUser() {
  try {
    const storedUser = localStorage.getItem('libraryUser');
    return storedUser ? JSON.parse(storedUser) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('accessToken'));
  const [user, setUser] = useState(() =>
    localStorage.getItem('accessToken') ? readStoredUser() : null,
  );

  const login = useCallback((accessToken, authenticatedUser) => {
    if (!accessToken) {
      throw new Error('The authentication response did not include an access token.');
    }

    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('libraryUser', JSON.stringify(authenticatedUser));
    setToken(accessToken);
    setUser(authenticatedUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('libraryUser');
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ token, user, isAuthenticated: Boolean(token), login, logout }),
    [login, logout, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
