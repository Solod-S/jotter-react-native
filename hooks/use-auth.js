import { useContext } from 'react';

import { SessionContext } from '../lib/auth/session';

export function useAuth() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useAuth must be used inside SessionProvider');
  }
  return context;
}
