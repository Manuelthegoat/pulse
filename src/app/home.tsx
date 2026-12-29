import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ExerciseFigure } from '@/components/figure';
import { Icon } from '@/components/icons';
import { Button, IconButton, Screen, TextLink, Txt } from '@/components/ui';
import { colors } from '@/constants/theme';
import { useProfile } from '@/context/auth';
import { useSessions } from '@/context/sessions';
import { fromDay, toDay, WEEKDAYS, weekOf } from '@/lib/dates';
import { savedWorkout, type SavedWorkout } from '@/lib/storage';
import { computeStreak } from '@/lib/streak';
import { buildPlan, findWorkout, intensityFrom, suggestWorkout, WORKOUTS } from '@/lib/workouts';

export default function Home() {
  const profile = useProfile();
  const { sessions, loading, error, unsynced, refresh } = useSessions();
  const [saved, setSaved] = useState<SavedWorkout | null>(null);
  const userId = profile?.id;

  useFocusEffect(
    useCallback(() => {
      if (!userId) return;
      let current = true;
      savedWorkout(userId)
        .get()
        .then((value) => current && setSaved(value));
      return () => {
        current = false;
      };
    }, [userId])
  );

  if (!profile?.goal) return null;

  const today = toDay(new Date());
  const days = new Set(sessions.map((session) => session.performed_on));
  const streak = computeStreak(days, today);
  const week = weekOf(today);
  const doneThisWeek = week.filter((day) => days.has(day)).length;
  const intensity = intensityFrom(sessions);
  const suggested = suggestWorkout(profile.goal, sessions.length);
  const planFor = (workout: typeof suggested) =>
    buildPlan({
      workout,
      experience: profile.experience,
      minutes: profile.minutes_per_session,
      intensity,
    });
  const plan = planFor(suggested);
  const resumable = findWorkout(saved?.workoutId);
  const firstName = profile.full_name?.trim().split(/\s+/)[0];

  return (
    <Screen>
      <View style={styles.top}>
        <View style={styles.fill}>
          <Txt color={colors.muted}>{firstName ? `Hi ${firstName},` : 'Hi there,'}</Txt>
          <Txt variant="title" accessibilityRole="header">
            {days.has(today) ? "You've moved today" : 'Ready to move?'}
          </Txt>
        </View>
        <IconButton icon="calendar" label="History" onPress={() => router.push('/history')} />
        <IconButton icon="user" label="Profile" onPress={() => router.push('/profile')} />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${streak.current}-day streak. ${doneThisWeek} of ${profile.weekly_target} days this week. Open history`}
        onPress={() => router.push('/history')}
        style={styles.streak}>
        <View style={styles.streakTop}>
          <View style={styles.flame}>
            <Icon name="flame" size={22} color={colors.accent} />
          </View>
          <View style={styles.fill}>
            <Txt variant="label">
              {streak.current > 0 ? `${streak.current}-day streak` : 'Start a streak today'}
            </Txt>
            <Txt variant="small" color={colors.muted}>
              {doneThisWeek} of {profile.weekly_target} days this week
            </Txt>
          </View>
        </View>
        <View style={styles.week}>
          {week.map((day, i) => {
            const done = days.has(day);
            const grace = streak.graceDays.has(day);
            return (
              <View key={day} style={styles.day}>
                <Txt variant="small" color={colors.muted}>
                  {WEEKDAYS[i][0]}
                </Txt>
                <View
                  style={[
                    styles.dayDot,
                    grace && styles.grace,
                    done && { backgroundColor: colors.brand },
                    day === today && { borderColor: colors.brand },
                  ]}>
                  {done ? (
                    <Icon name="check" size={16} color={colors.white} strokeWidth={2.5} />
                  ) : (
                    <Txt variant="small">{fromDay(day).getDate()}</Txt>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </Pressable>

      {error && (
        <View style={styles.notice}>
          <Txt variant="small" style={styles.fill}>
            We couldn&apos;t refresh your history.
          </Txt>
          <TextLink title="Try again" onPress={() => refresh().catch(() => {})} />
        </View>
      )}
      {!error && !loading && unsynced > 0 && (
        <View style={styles.notice}>
          <Txt variant="small" style={styles.fill}>
            {unsynced === 1 ? '1 workout is' : `${unsynced} workouts are`} saved on this phone and
            not uploaded yet.
          </Txt>
          <TextLink title="Upload" onPress={() => refresh().catch(() => {})} />
        </View>
      )}

      {resumable && (
        <View style={styles.resume}>
          <View style={styles.fill}>
            <Txt variant="label">{resumable.title}</Txt>
            <Txt variant="small" color={colors.muted}>
              Paused. Pick up where you left off.
            </Txt>
          </View>
          <Button
            title="Resume"
            onPress={() =>
              router.push({
                pathname: '/workout/[id]',
                params: { id: resumable.id, resume: '1' },
              })
            }
          />
        </View>
      )}

      <Txt variant="heading" style={styles.section}>
        Today&apos;s workout
      </Txt>
      <View style={styles.card}>
        <View style={styles.cardArt}>
          <ExerciseFigure exercise={suggested.moves[0]} height={170} />
        </View>
        <View style={styles.cardBody}>
          <Txt variant="title">{suggested.title}</Txt>
          <Txt color={colors.muted}>{suggested.blurb}</Txt>
          <View style={styles.facts}>
            <Fact icon="clock" text={`${Math.round(plan.totalSeconds / 60)} min`} />
            <Fact icon="dumbbell" text={`${plan.moves} moves`} />
            <Fact icon="pulse" text={`${plan.workSeconds}s on, ${plan.restSeconds}s off`} />
          </View>
          <Button
            title="Start workout"
            onPress={() =>
              router.push({ pathname: '/workout/[id]', params: { id: suggested.id } })
            }
          />
        </View>
      </View>

      <Txt variant="heading" style={styles.section}>
        More workouts
      </Txt>
      <View style={styles.list}>
        {WORKOUTS.filter(({ id }) => id !== suggested.id).map((workout) => (
          <Pressable
            key={workout.id}
            accessibilityRole="button"
            accessibilityLabel={`Start ${workout.title}`}
            onPress={() => router.push({ pathname: '/workout/[id]', params: { id: workout.id } })}
            style={styles.row}>
            <View style={styles.thumb}>
              <ExerciseFigure exercise={workout.moves[0]} playing={false} height={48} />
            </View>
            <View style={styles.fill}>
              <Txt variant="label">{workout.title}</Txt>
              <Txt variant="small" color={colors.muted}>
                {workout.blurb}
              </Txt>
            </View>
            <Icon name="right" size={20} color={colors.faint} />
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

function Fact({ icon, text }: { icon: 'clock' | 'dumbbell' | 'pulse'; text: string }) {
  return (
    <View style={styles.fact}>
      <Icon name={icon} size={16} color={colors.brand} />
      <Txt variant="small">{text}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16 },
  streak: { backgroundColor: colors.lilac, borderRadius: 12, padding: 16, gap: 16 },
  streakTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flame: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { alignItems: 'center', gap: 6 },
  dayDot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: 'transparent',
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grace: { backgroundColor: colors.grace, borderColor: colors.graceBorder },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
    backgroundColor: colors.grace,
  },
  resume: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.brand,
  },
  section: { marginTop: 28, marginBottom: 12 },
  card: { borderRadius: 12, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  cardArt: { backgroundColor: colors.lilac, paddingTop: 12 },
  cardBody: { padding: 16, gap: 8 },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginVertical: 8 },
  fact: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  list: { gap: 10 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumb: {
    width: 68,
    height: 56,
    borderRadius: 8,
    backgroundColor: colors.lilac,
    justifyContent: 'center',
  },
});
