import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icons';
import { Header, IconButton, Screen, TextLink, Txt } from '@/components/ui';
import { colors, fonts } from '@/constants/theme';
import { useSessions } from '@/context/sessions';
import { addDays, fromDay, monthGrid, MONTHS, toDay, WEEKDAYS } from '@/lib/dates';
import { computeStreak } from '@/lib/streak';
import type { Feedback, WorkoutSession } from '@/lib/types';

const FEEDBACK: Record<Feedback, { label: string; background: string; color: string }> = {
  too_easy: { label: 'Too easy', background: colors.greenSoft, color: colors.green },
  just_right: { label: 'Just right', background: colors.lilac, color: colors.brandDark },
  too_hard: { label: 'Too hard', background: '#fdebdc', color: colors.accent },
};

export default function History() {
  const { sessions, loading, error, refresh } = useSessions();
  const today = toDay(new Date());
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [showAll, setShowAll] = useState(false);

  const days = new Set(sessions.map((session) => session.performed_on));
  const { graceDays } = computeStreak(days, today);
  const now = fromDay(today);
  const atCurrentMonth = month.year === now.getFullYear() && month.month === now.getMonth();
  const weekAgo = addDays(today, -6);
  const visible = showAll
    ? sessions
    : sessions.filter((session) => session.performed_on >= weekAgo);

  const shift = (amount: number) => {
    const next = new Date(month.year, month.month + amount, 1);
    setMonth({ year: next.getFullYear(), month: next.getMonth() });
  };

  return (
    <Screen>
      <Header title="History" onBack={() => router.back()} />

      <View style={styles.calendar}>
        <View style={styles.monthRow}>
          <Txt variant="heading" color={colors.brand} style={styles.fill}>
            {MONTHS[month.month]} {month.year}
          </Txt>
          <IconButton
            icon="left"
            label="Previous month"
            size={20}
            color={colors.brand}
            onPress={() => shift(-1)}
          />
          <IconButton
            icon="right"
            label="Next month"
            size={20}
            color={colors.brand}
            disabled={atCurrentMonth}
            onPress={() => shift(1)}
          />
        </View>
        <View style={styles.grid}>
          {WEEKDAYS.map((name) => (
            <View key={name} style={styles.cell}>
              <Txt variant="small" style={{ fontFamily: fonts.semibold }}>
                {name}
              </Txt>
            </View>
          ))}
          {monthGrid(month.year, month.month).map(({ day, inMonth }) => {
            const done = inMonth && days.has(day);
            const grace = inMonth && graceDays.has(day);
            const color = done ? colors.white : inMonth ? colors.text : '#cfccd4';
            const date = fromDay(day);
            const status = done ? ', workout' : grace ? ', grace day' : '';
            return (
              <View key={day} style={styles.cell}>
                <View
                  accessible
                  accessibilityLabel={`${MONTHS[date.getMonth()]} ${date.getDate()}${status}`}
                  style={[
                    styles.date,
                    grace && styles.grace,
                    done && { backgroundColor: colors.brand },
                    day === today && { borderColor: colors.brand },
                  ]}>
                  <Txt variant="small" color={color}>
                    {date.getDate()}
                  </Txt>
                </View>
              </View>
            );
          })}
        </View>
        <View style={styles.legend}>
          <Key label="Workout" style={{ backgroundColor: colors.brand, borderColor: colors.brand }} />
          <Key label="Grace day" style={styles.grace} />
          <Key label="Today" style={{ borderColor: colors.brand }} />
        </View>
      </View>

      <View style={styles.listHead}>
        <Txt variant="heading" style={styles.fill}>
          {showAll ? 'All workouts' : 'Last 7 days'}
        </Txt>
        <TextLink title={showAll ? 'Show less' : 'See all'} onPress={() => setShowAll(!showAll)} />
      </View>

      {error && (
        <View style={styles.message}>
          <Txt color={colors.muted}>We couldn&apos;t refresh your history.</Txt>
          <TextLink title="Try again" onPress={() => refresh().catch(() => {})} />
        </View>
      )}
      {loading && visible.length === 0 && <ActivityIndicator color={colors.brand} />}
      {!loading && !error && visible.length === 0 && (
        <Txt color={colors.muted}>
          {showAll || sessions.length === 0
            ? 'Finish a workout and it will show up here.'
            : 'No workouts in the last 7 days.'}
        </Txt>
      )}
      {visible.map((session) => (
        <Entry key={session.id} session={session} />
      ))}
    </Screen>
  );
}

function Key({ label, style }: { label: string; style: object }) {
  return (
    <View style={styles.key}>
      <View style={[styles.keyDot, style]} />
      <Txt variant="small" color={colors.muted}>
        {label}
      </Txt>
    </View>
  );
}

function Entry({ session }: { session: WorkoutSession }) {
  const date = fromDay(session.performed_on);
  const feedback = session.feedback && FEEDBACK[session.feedback];
  return (
    <View style={styles.entry}>
      <View style={styles.timeline}>
        <View style={styles.bullet} />
        <View style={styles.thread} />
      </View>
      <View style={styles.entryCard}>
        <View style={styles.entryTop}>
          <Txt variant="label" style={styles.fill}>
            {session.workout_title}
          </Txt>
          <Txt variant="small" color={colors.muted}>
            {WEEKDAYS[date.getDay()]} {date.getDate()} {MONTHS[date.getMonth()].slice(0, 3)}
          </Txt>
        </View>
        <View style={styles.tags}>
          <View style={styles.tag}>
            <Icon name="clock" size={14} color={colors.text} />
            <Txt variant="small">{Math.max(1, Math.round(session.active_seconds / 60))} min</Txt>
          </View>
          {feedback && (
            <View style={[styles.tag, { backgroundColor: feedback.background }]}>
              <Txt variant="small" color={feedback.color}>
                {feedback.label}
              </Txt>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  calendar: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12 },
  monthRow: { flexDirection: 'row', alignItems: 'center', paddingLeft: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, height: 44, alignItems: 'center', justifyContent: 'center' },
  date: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  grace: { backgroundColor: colors.grace, borderColor: colors.graceBorder },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, padding: 8 },
  key: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  keyDot: { width: 10, height: 10, borderRadius: 5, borderWidth: 1.5 },
  listHead: { flexDirection: 'row', alignItems: 'center', marginTop: 24, marginBottom: 12 },
  message: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  entry: { flexDirection: 'row', gap: 12 },
  timeline: { width: 10, alignItems: 'center', paddingTop: 20 },
  bullet: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.brand },
  thread: { flex: 1, width: 1.5, backgroundColor: colors.dot, marginTop: 4, marginBottom: -16 },
  entryCard: {
    flex: 1,
    padding: 14,
    gap: 8,
    marginBottom: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  entryTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tags: { flexDirection: 'row', gap: 6 },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
});
