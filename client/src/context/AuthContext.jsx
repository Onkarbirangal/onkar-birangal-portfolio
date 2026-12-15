import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setAuthToken } from '../services/api';

const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;
    // Restore HTTP-only cookie session if present on admin routes
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
      api
        .getMe()
        .then((res) => {
          if (active && res?.authenticated && res.admin) {
            setAdmin(res.admin);
          }
        })
        .catch(() => {
          // Not authenticated yet
        })
        .finally(() => {
          if (active) setCheckingSession(false);
        });
    } else {
      setCheckingSession(false);
    }
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await api.loginAdmin(email, password);
    setAuthToken(res.token);
    setAdmin(res.admin);
  }, []);

  const setup = useCallback(async (email, password, setupSecret) => {
    const res = await api.setupAdmin(email, password, setupSecret);
    setAuthToken(res.token);
    setAdmin(res.admin);
  }, []);

  const logout = useCallback(async () => {
    setAuthToken(null);
    setAdmin(null);
    try {
      await api.logoutAdmin();
    } catch {
      // Cookie cleared locally even if network fails
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        admin,
        checkingSession,
        isAuthenticated: Boolean(admin),
        login,
        setup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

export { AuthProvider, useAuth };
