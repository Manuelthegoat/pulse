import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Confetti } from '@/components/confetti';
import { Icon, type IconName } from '@/components/icons';
import { Button, Screen, Txt } from '@/components/ui';
import { colors } from '@/constants/theme';
import { useProfile } from '@/context/auth';
import { useSessions } from '@/context/sessions';
import { toDay, weekOf } from '@/lib/dates';
import { computeStreak } from '@/lib/streak';

export default function Complete() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const profile = useProfile();
  const { sessions } = useSessions();
  const session = sessions.find((item) => item.id === id);
  if (!session || !profile) return <Redirect href="/home" />;

  const today = toDay(new Date());
  const days = new Set(sessions.map((item) => item.performed_on));
  const streak = computeStreak(days, today).current;
  const thisWeek = weekOf(today).filter((day) => days.has(day)).length;
  const firstName = profile.full_name?.trim().split(/\s+/)[0];

  return (
    <Screen
      footer={
        <Button
          title="Continue"
          onPress={() => router.replace({ pathname: '/feedback', params: { id } })}
        />
      }>
      <Confetti />
      <View style={styles.halo}>
        <View style={styles.badge}>
          <Icon name="check" size={56} color={colors.white} />
        </View>
      </View>
      <Txt variant="title" center accessibilityRole="header">
        Workout done!
      </Txt>
      <Txt center color={colors.muted} style={styles.note}>
        Nice work{firstName ? `, ${firstName}` : ''}. That counts toward your week.
      </Txt>
      <View style={styles.stats}>
        <Stat
          icon="clock"
          tint={colors.yellow}
          value={String(Math.max(1, Math.round(session.active_seconds / 60)))}
          label="Minutes"
        />
        <Stat icon="dumbbell" tint={colors.brand} value={String(session.moves)} label="Moves" />
        <Stat
          icon="calendar"
          tint={colors.green}
          value={`${thisWeek} of ${profile.weekly_target}`}
          label="This week"
        />
      </View>
      <View style={styles.streak}>
        <View style={styles.flame}>
          <Icon name="flame" size={22} color={colors.accent} />
        </View>
        <View>
          <Txt variant="label">{streak}-day streak</Txt>
          <Txt variant="small" color={colors.muted}>
            Keep it gentle and keep going.
          </Txt>
        </View>
      </View>
    </Screen>
  );
}

function Stat({
  icon,
  tint,
  value,
  label,
}: {
  icon: IconName;
  tint: string;
  value: string;
  label: string;
}) {
  return (
    <View style={styles.stat}>
      <Icon name={icon} size={22} color={tint} />
      <Txt variant="heading">{value}</Txt>
      <Txt variant="small" color={colors.muted}>
        {label}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  halo: {
    width: 136,
    height: 136,
    borderRadius: 68,
    backgroundColor: colors.lilac,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: 60,
    marginBottom: 28,
  },
  badge: {
    width: 98,
    height: 98,
    borderRadius: 49,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: { marginTop: 6 },
  stats: { flexDirection: 'row', gap: 10, marginTop: 24 },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 20,
    padding: 14,
    borderRadius: 8,
    backgroundColor: colors.lilac,
  },
  flame: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
