import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

const TOKEN_KEY = 'avg_token';
const PENDING_KEY = 'avg_pending';

// Reads the expiry time (seconds) inside the JWT. Only used to show a timer - the server still verifies everything.
function tokenExpiry(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.exp * 1000;
  } catch (e) {
    return 0;
  }
}

const readJson = (key) => {
  try { return JSON.parse(sessionStorage.getItem(key)); } catch (e) { return null; }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const saved = sessionStorage.getItem(TOKEN_KEY);
    return saved && tokenExpiry(saved) > Date.now() ? saved : null;
  });
  // Aadhaar number typed on the login page, kept only until OTP verification finishes
  const [pending, setPending] = useState(() => readJson(PENDING_KEY));

  const startVerification = useCallback((info) => {
    sessionStorage.setItem(PENDING_KEY, JSON.stringify(info));
    setPending(info);
  }, []);

  const login = useCallback((newToken) => {
    sessionStorage.setItem(TOKEN_KEY, newToken);
    sessionStorage.removeItem(PENDING_KEY);
    setToken(newToken);
    setPending(null);
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(PENDING_KEY);
    setToken(null);
    setPending(null);
  }, []);

  const value = useMemo(
    () => ({ token, pending, expiresAt: token ? tokenExpiry(token) : 0, startVerification, login, logout }),
    [token, pending, startVerification, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
