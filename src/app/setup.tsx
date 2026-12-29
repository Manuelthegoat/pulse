import { router } from 'expo-router';

import { SetupFlow } from '@/components/setup-flow';
import { useAuth } from '@/context/auth';
import { pendingPreferences } from '@/lib/storage';

export default function Setup() {
  const { status, profile, updateProfile } = useAuth();

  if (status === 'needsSetup') {
    return (
      <SetupFlow
        initial={{ minutes_per_session: profile?.minutes_per_session }}
        onDone={updateProfile}
      />
    );
  }
  return (
    <SetupFlow
      onExit={() => (router.canGoBack() ? router.back() : router.replace('/welcome'))}
      onDone={async (preferences) => {
        await pendingPreferences.set(preferences);
        router.push('/sign-up');
      }}
    />
  );
}
