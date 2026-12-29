import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

import { supabase } from './supabase';

export type Provider = 'google' | 'facebook' | 'apple';
export type CodeMode = 'signup' | 'recovery';

export const CODE_LENGTH = 6;
export const MIN_PASSWORD = 8;

export function isEmail(value: string) {
  return /^\S+@\S+\.\S+$/.test(value.trim());
}

export function describeError(error: unknown): string {
  const message = error instanceof Error ? error.message : '';
  if (!message || /network request failed|failed to fetch|fetch failed/i.test(message)) {
    return "We couldn't reach the server. Check your connection and try again.";
  }
  return message;
}

/** Opens the provider's sign-in page. Resolves without a session if the user closes it. */
export async function signInWithProvider(provider: Provider): Promise<void> {
  const redirectTo = Linking.createURL('/auth-callback');
  const web = Platform.OS === 'web';
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo, skipBrowserRedirect: !web },
  });
  if (error) throw error;
  if (web || !data.url) return;

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success') return;
  const params = new URL(result.url).searchParams;
  const code = params.get('code');
  if (!code) throw new Error(params.get('error_description') ?? 'Sign-in was not completed.');
  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
  if (exchangeError) throw exchangeError;
}
