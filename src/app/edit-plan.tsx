import { router } from 'expo-router';

import { SetupFlow } from '@/components/setup-flow';
import { useAuth, useProfile } from '@/context/auth';

export default function EditPlan() {
  const { updateProfile } = useAuth();
  const profile = useProfile();
  if (!profile) return null;
  return (
    <SetupFlow
      initial={{
        gender: profile.gender ?? undefined,
        goal: profile.goal ?? undefined,
        experience: profile.experience,
        minutes_per_session: profile.minutes_per_session,
      }}
      onExit={() => router.back()}
      onDone={async (preferences) => {
        await updateProfile(preferences);
        router.back();
      }}
    />
  );
}
