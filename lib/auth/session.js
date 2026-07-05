import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';

import { setAuthFailureHandler } from '../api/client';
import { useQueryClient } from '../query/client';
import { clearTokens, getAccessToken, getRefreshToken, setTokens } from './storage';

export const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  const clearSession = useCallback(async ({ redirect = true } = {}) => {
    await clearTokens();
    queryClient.clear();
    setIsAuthenticated(false);
    setUser(null);
    if (redirect) {
      router.replace('/(auth)/login');
    }
  }, [queryClient, router]);

  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      const [access, refresh] = await Promise.all([getAccessToken(), getRefreshToken()]);
      if (!mounted) return;
      setIsAuthenticated(Boolean(access && refresh));
      setIsBootstrapping(false);
    }

    bootstrap();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    setAuthFailureHandler(() => {
      clearSession({ redirect: true });
    });

    return () => setAuthFailureHandler(null);
  }, [clearSession]);

  const saveSession = useCallback(async (tokens, nextUser = null) => {
    await setTokens(tokens);
    setUser(nextUser);
    setIsAuthenticated(true);
  }, []);

  const value = useMemo(() => ({
    isBootstrapping,
    isAuthenticated,
    user,
    saveSession,
    logout: () => clearSession({ redirect: true }),
  }), [clearSession, isAuthenticated, isBootstrapping, saveSession, user]);

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  );
}
