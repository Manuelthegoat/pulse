import type { Session } from '@supabase/supabase-js';
import { createContext, use, useCallback, useEffect, useState, type PropsWithChildren } from 'react';

import { pendingPreferences } from '@/lib/storage';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { Profile } from '@/lib/types';

/**
 * loading: working out who the user is
 * guest: signed out
 * recovering: signed in with a reset code, must choose a new password
 * error: signed in, but the profile couldn't be loaded
 * needsSetup: signed in, setup questions unanswered
 * ready: signed in and set up
 */
export type AuthStatus = 'loading' | 'guest' | 'recovering' | 'error' | 'needsSetup' | 'ready';

type AuthValue = {
  status: AuthStatus;
  session: Session | null;
  profile: Profile | null;
  setRecovering: (value: boolean) => void;
  reloadProfile: () => void;
  updateProfile: (changes: Partial<Omit<Profile, 'id'>>) => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function useAuth() {
  const value = use(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}

/** For screens that only exist once the user is signed in and set up. */
export function useProfile() {
  const { profile } = useAuth();
  return profile;
}

async function loadProfile(userId: string): Promise<Profile> {
  const pending = await pendingPreferences.get();
  if (pending) {
    const { data, error } = await supabase
      .from('profiles')
      .update(pending)
      .eq('id', userId)
      .select()
      .single();
    if (error) throw error;
    await pendingPreferences.clear();
    return data as Profile;
  }
  const { data, error } = await supabase.from('profiles').select().eq('id', userId).single();
  if (error) throw error;
  return data as Profile;
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null | undefined>(
    isSupabaseConfigured ? undefined : null
  );
  const [profile, setProfile] = useState<Profile | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [recovering, setRecovering] = useState(false);
  const userId = session?.user.id;

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) return;
    let current = true;
    loadProfile(userId).then(
      (loaded) => {
        if (!current) return;
        setProfile(loaded);
        setFailed(false);
      },
      () => current && setFailed(true)
    );
    return () => {
      current = false;
    };
  }, [userId, attempt]);

  const reloadProfile = useCallback(() => {
    setFailed(false);
    setAttempt((n) => n + 1);
  }, []);

  const updateProfile = useCallback(
    async (changes: Partial<Omit<Profile, 'id'>>) => {
      if (!userId) throw new Error('Not signed in');
      const { data, error } = await supabase
        .from('profiles')
        .update(changes)
        .eq('id', userId)
        .select()
        .single();
      if (error) throw error;
      setProfile(data as Profile);
    },
    [userId]
  );

  // A profile left over from a previous account must never be shown.
  const ownProfile = profile && profile.id === userId ? profile : null;

  let status: AuthStatus;
  if (session === undefined) status = 'loading';
  else if (session === null) status = 'guest';
  else if (recovering) status = 'recovering';
  else if (ownProfile) status = ownProfile.goal ? 'ready' : 'needsSetup';
  else status = failed ? 'error' : 'loading';

  return (
    <AuthContext
      value={{
        status,
        session: session ?? null,
        profile: ownProfile,
        setRecovering,
        reloadProfile,
        updateProfile,
      }}>
      {children}
    </AuthContext>
  );
}
