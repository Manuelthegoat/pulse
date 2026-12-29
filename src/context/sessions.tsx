import { createContext, use, useCallback, useEffect, useRef, useState, type PropsWithChildren } from 'react';

import { useAuth } from './auth';

import { outbox } from '@/lib/storage';
import { supabase } from '@/lib/supabase';
import type { WorkoutSession } from '@/lib/types';

type SessionsValue = {
  /** Newest first, including sessions still waiting to upload. */
  sessions: WorkoutSession[];
  loading: boolean;
  error: boolean;
  /** Number of sessions saved on this device but not yet on the server. */
  unsynced: number;
  refresh: () => Promise<void>;
  saveSession: (session: WorkoutSession) => Promise<void>;
};

const SessionsContext = createContext<SessionsValue | null>(null);

export function useSessions() {
  const value = use(SessionsContext);
  if (!value) throw new Error('useSessions must be used inside SessionsProvider');
  return value;
}

type UserData = {
  remote: WorkoutSession[];
  waiting: WorkoutSession[];
  loading: boolean;
  error: boolean;
};

const EMPTY: UserData = { remote: [], waiting: [], loading: true, error: false };

export function SessionsProvider({ children }: PropsWithChildren) {
  const { session } = useAuth();
  const userId = session?.user.id;
  // Kept per user so a slow response for one account never shows up in another.
  const [byUser, setByUser] = useState<Record<string, UserData>>({});
  // Storage reads and writes run one at a time so none of them overwrite each other.
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const enqueue = useCallback((task: () => Promise<void>) => {
    const run = queue.current.then(task);
    queue.current = run.catch(() => {});
    return run;
  }, []);

  const patch = useCallback(
    (id: string, change: (data: UserData) => Partial<UserData>) =>
      setByUser((all) => {
        const data = all[id] ?? EMPTY;
        return { ...all, [id]: { ...data, ...change(data) } };
      }),
    []
  );

  /** Uploads waiting sessions. Anything that fails stays on the device for next time. */
  const flush = useCallback(
    async (id: string) => {
      const items = (await outbox(id).get()) ?? [];
      if (items.length === 0) return;
      const { error } = await supabase.from('sessions').upsert(items);
      if (error) {
        patch(id, () => ({ waiting: items }));
        return;
      }
      await outbox(id).clear();
      patch(id, ({ remote }) => ({ remote: merge(remote, items), waiting: [] }));
    },
    [patch]
  );

  const refresh = useCallback(async () => {
    if (!userId) return;
    await enqueue(async () => {
      await flush(userId);
      const { data, error } = await supabase
        .from('sessions')
        .select()
        .order('completed_at', { ascending: false })
        .limit(1000);
      patch(userId, ({ remote }) => ({
        remote: error ? remote : (data as WorkoutSession[]),
        error: Boolean(error),
        loading: false,
      }));
    });
  }, [enqueue, flush, patch, userId]);

  const saveSession = useCallback(
    async (item: WorkoutSession) => {
      if (!userId) return;
      await enqueue(async () => {
        const waiting = merge((await outbox(userId).get()) ?? [], [item]);
        await outbox(userId).set(waiting);
        patch(userId, () => ({ waiting }));
      });
      // Safe on the device now; uploading shouldn't hold up the screen.
      enqueue(() => flush(userId)).catch(() => {});
    },
    [enqueue, flush, patch, userId]
  );

  useEffect(() => {
    refresh().catch(() => {});
  }, [refresh]);

  const { remote, waiting, loading, error } = (userId && byUser[userId]) || EMPTY;
  return (
    <SessionsContext
      value={{
        sessions: merge(remote, waiting),
        loading,
        error,
        unsynced: waiting.length,
        refresh,
        saveSession,
      }}>
      {children}
    </SessionsContext>
  );
}

function merge(base: WorkoutSession[], changes: WorkoutSession[]): WorkoutSession[] {
  const byId = new Map(base.map((row) => [row.id, row]));
  changes.forEach((row) => byId.set(row.id, row));
  return [...byId.values()].sort(
    (a, b) => Date.parse(b.completed_at) - Date.parse(a.completed_at)
  );
}
