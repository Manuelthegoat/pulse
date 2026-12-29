import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(url && key);

// "Remember me" off keeps the session in memory only, so it ends when the app closes.
const memory = new Map<string, string>();
let persist = true;

export function setRememberSession(remember: boolean) {
  persist = remember;
}

const storage = {
  getItem: async (name: string) => memory.get(name) ?? (await AsyncStorage.getItem(name)),
  setItem: async (name: string, value: string) => {
    memory.set(name, value);
    if (persist) await AsyncStorage.setItem(name, value);
    else await AsyncStorage.removeItem(name);
  },
  removeItem: async (name: string) => {
    memory.delete(name);
    await AsyncStorage.removeItem(name);
  },
};

// The placeholder is never contacted: the app shows setup instructions until it is configured.
export const supabase = createClient(url || 'http://localhost', key || 'not-configured', {
  auth: {
    storage,
    flowType: 'pkce',
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: Platform.OS === 'web',
  },
});

if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
