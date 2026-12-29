import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { DMSans_600SemiBold } from '@expo-google-fonts/dm-sans/600SemiBold';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { colors } from '@/constants/theme';
import { AuthProvider, useAuth, type AuthStatus } from '@/context/auth';
import { SessionsProvider } from '@/context/sessions';

SplashScreen.preventAutoHideAsync();

/** Where each status belongs. Index shows the splash and the "couldn't load" message. */
const ENTRY: Record<AuthStatus, string> = {
  loading: 'index',
  error: 'index',
  guest: 'welcome',
  recovering: 'new-password',
  needsSetup: 'setup',
  ready: 'home',
};

export default function RootLayout() {
  const [loaded, fontError] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
  });
  // A missing font shouldn't stop the app from opening.
  if (!loaded && !fontError) return null;
  return (
    <AuthProvider>
      <SessionsProvider>
        <StatusBar style="dark" />
        <Navigator />
      </SessionsProvider>
    </AuthProvider>
  );
}

function Navigator() {
  const { status } = useAuth();
  const guest = status === 'guest';
  const ready = status === 'ready';
  const entry = ENTRY[status];

  useEffect(() => {
    if (status !== 'loading') SplashScreen.hide();
  }, [status]);

  // When a guard turns off, its screens leave the stack and the router opens the entry screen.
  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.white } }}>
      <Stack.Screen name="index" options={{ animation: 'fade' }} />
      <Stack.Screen name="auth-callback" />
      <Stack.Protected guard={guest} redirectTo={entry}>
        <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
        <Stack.Screen name="sign-up" />
        <Stack.Screen name="sign-in" />
        <Stack.Screen name="forgot-password" />
        <Stack.Screen name="verify" />
      </Stack.Protected>
      <Stack.Protected guard={status === 'recovering'} redirectTo={entry}>
        <Stack.Screen name="new-password" />
      </Stack.Protected>
      <Stack.Protected guard={guest || status === 'needsSetup'} redirectTo={entry}>
        <Stack.Screen name="setup" />
      </Stack.Protected>
      <Stack.Protected guard={ready} redirectTo={entry}>
        <Stack.Screen name="home" options={{ animation: 'fade' }} />
        <Stack.Screen name="history" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="edit-plan" />
        <Stack.Screen name="workout/[id]" options={{ gestureEnabled: false }} />
        <Stack.Screen name="complete" options={{ gestureEnabled: false, animation: 'fade' }} />
        <Stack.Screen name="feedback" />
      </Stack.Protected>
    </Stack>
  );
}
