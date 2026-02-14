import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import {
  getStoredToken,
  getStoredUser,
  signIn as authSignIn,
  signOut as authSignOut,
  signUp as authSignUp,
  type AuthToken,
  type AuthUser,
} from '@/services/auth';

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

type AuthContextValue = {
  status: AuthStatus;
  user: AuthUser | null;
  token: AuthToken | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<AuthToken | null>(null);

  useEffect(() => {
    async function bootstrap() {
      try {
        const [storedToken, storedUser] = await Promise.all([getStoredToken(), getStoredUser()]);
        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(storedUser);
          setStatus('authenticated');
        } else {
          setStatus('unauthenticated');
        }
      } catch (e) {
        console.warn('Failed to restore auth state', e);
        setStatus('unauthenticated');
      }
    }

    void bootstrap();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      token,
      signIn: async (email, password) => {
        setStatus('loading');
        try {
          const result = await authSignIn(email, password);
          setUser(result.user);
          setToken(result.token);
          setStatus('authenticated');
        } catch (e) {
          setStatus(user && token ? 'authenticated' : 'unauthenticated');
          throw e;
        }
      },
      signUp: async (email, password) => {
        setStatus('loading');
        const result = await authSignUp(email, password);
        setUser(result.user);
        setToken(result.token);
        setStatus('authenticated');
      },
      signOut: async () => {
        setStatus('loading');
        await authSignOut();
        setUser(null);
        setToken(null);
        setStatus('unauthenticated');
      },
    }),
    [status, user, token]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

