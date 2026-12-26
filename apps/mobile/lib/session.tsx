import { getProfile, suggestedName, type Profile } from '@minglevipe/api';
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';
import { supabase } from './supabase';

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'signedOut' }
  | { status: 'noProfile'; userId: string; suggestedName: string }
  | { status: 'ready'; profile: Profile };

const SessionContext = createContext<{ state: State; reload: () => void } | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  // undefined: oturum henüz okunmadı
  const [userId, setUserId] = useState<string | null | undefined>(undefined);
  const [name, setName] = useState('');
  const [state, setState] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const reload = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
      setName(suggestedName(session?.user.user_metadata));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (userId === undefined) return;
    if (userId === null) return setState({ status: 'signedOut' });
    let current = true;
    void getProfile(supabase, userId).then((result) => {
      if (!current) return;
      if (!result.ok) setState({ status: 'error' });
      else if (!result.data) setState({ status: 'noProfile', userId, suggestedName: name });
      else setState({ status: 'ready', profile: result.data });
    });
    return () => {
      current = false;
    };
  }, [userId, name, attempt]);

  return <SessionContext value={{ state, reload }}>{children}</SessionContext>;
}

export function useSession() {
  const value = use(SessionContext);
  if (!value) throw new Error('useSession, SessionProvider içinde kullanılmalı');
  return value;
}
