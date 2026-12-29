import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button, FormError, Header, Screen, Txt } from '@/components/ui';
import { colors } from '@/constants/theme';
import { useAuth, useProfile } from '@/context/auth';
import { describeError } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import type { Experience, Goal } from '@/lib/types';

const GOALS: Record<Goal, string> = {
  lose_weight: 'Lose weight',
  keep_fit: 'Keep fit',
  get_stronger: 'Get stronger',
  gain_muscle: 'Gain muscle mass',
};
const LEVELS: Record<Experience, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export default function ProfileScreen() {
  const { session, updateProfile } = useAuth();
  const profile = useProfile();
  const [error, setError] = useState<string | null>(null);
  if (!profile?.goal) return null;

  async function setTarget(days: number) {
    setError(null);
    try {
      await updateProfile({ weekly_target: days });
    } catch {
      setError("We couldn't save that. Check your connection and try again.");
    }
  }

  async function signOut() {
    // Local scope signs out this device only, and works offline.
    const { error: failure } = await supabase.auth.signOut({ scope: 'local' });
    if (failure) setError(describeError(failure));
  }

  return (
    <Screen
      footer={
        <>
          <FormError message={error} />
          <Button title="Sign out" outline onPress={signOut} />
        </>
      }>
      <Header title="Profile" onBack={() => router.back()} />
      <Txt variant="heading">{profile.full_name ?? 'Your account'}</Txt>
      <Txt color={colors.muted}>{session?.user.email}</Txt>

      <Txt variant="heading" style={styles.section}>
        Your plan
      </Txt>
      <View style={styles.card}>
        <Row label="Main goal" value={GOALS[profile.goal]} />
        <Row label="Experience" value={LEVELS[profile.experience]} />
        <Row label="Workout length" value={`${profile.minutes_per_session} min`} />
      </View>
      <Button title="Change plan" outline onPress={() => router.push('/edit-plan')} />

      <Txt variant="heading" style={styles.section}>
        Days per week
      </Txt>
      <View style={styles.days} accessibilityRole="radiogroup">
        {[1, 2, 3, 4, 5, 6, 7].map((days) => {
          const on = profile.weekly_target === days;
          return (
            <Pressable
              key={days}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`${days} days per week`}
              onPress={() => setTarget(days)}
              style={[styles.day, on && { backgroundColor: colors.brand }]}>
              <Txt variant="label" color={on ? colors.white : colors.brandDark}>
                {days}
              </Txt>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Txt color={colors.muted}>{label}</Txt>
      <Txt variant="label">{value}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 28, marginBottom: 12 },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 14 },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
  day: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.lilac,
  },
});
