import { randomUUID } from 'expo-crypto';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, Modal, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ExerciseFigure } from '@/components/figure';
import { Icon } from '@/components/icons';
import { Button, IconButton, Screen, TextLink, Txt } from '@/components/ui';
import { colors, fonts, MAX_WIDTH } from '@/constants/theme';
import { useProfile } from '@/context/auth';
import { useSessions } from '@/context/sessions';
import { toDay } from '@/lib/dates';
import { advance, formatClock, skip, startState } from '@/lib/player';
import { savedWorkout, type SavedWorkout } from '@/lib/storage';
import { buildPlan, EXERCISES, findWorkout, intensityFrom } from '@/lib/workouts';

export default function WorkoutScreen() {
  const { id, resume } = useLocalSearchParams<{ id: string; resume?: string }>();
  const profile = useProfile();
  const { sessions } = useSessions();
  const [start, setStart] = useState<SavedWorkout | null | undefined>(undefined);

  useEffect(() => {
    if (start !== undefined || !profile) return;
    let current = true;
    async function prepare(userId: string) {
      const workout = findWorkout(id);
      if (!workout) return null;
      const saved = resume ? await savedWorkout(userId).get() : null;
      if (saved?.workoutId === id) return saved;
      const settings = {
        experience: profile!.experience,
        minutes: profile!.minutes_per_session,
        intensity: intensityFrom(sessions),
      };
      const { steps } = buildPlan({ workout, ...settings });
      return { workoutId: workout.id, ...settings, state: startState(steps) };
    }
    prepare(profile.id).then((value) => current && setStart(value));
    return () => {
      current = false;
    };
  }, [start, profile, id, resume, sessions]);

  if (start === null) return <Redirect href="/home" />;
  if (!start || !profile) return null;
  return <Player initial={start} userId={profile.id} />;
}

/** The clock ticks often for a smooth countdown; longer gaps mean the app was suspended. */
const TICK_MS = 200;
const MAX_TICK_SECONDS = 1;

function Player({ initial, userId }: { initial: SavedWorkout; userId: string }) {
  useKeepAwake();
  const { saveSession } = useSessions();
  const [{ workout, plan }] = useState(() => {
    const found = findWorkout(initial.workoutId)!;
    return { workout: found, plan: buildPlan({ workout: found, ...initial }) };
  });
  const { steps } = plan;
  const [state, setState] = useState(initial.state);
  const [paused, setPaused] = useState(false);
  const finishing = useRef(false);
  const finished = state.index >= steps.length;

  useEffect(() => {
    if (paused || finished) return;
    let last = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      const seconds = Math.min((now - last) / 1000, MAX_TICK_SECONDS);
      last = now;
      setState((current) => advance(steps, current, seconds));
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [paused, finished, steps]);

  useEffect(() => {
    const appState = AppState.addEventListener('change', (next) => {
      if (next !== 'active') setPaused(true);
    });
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      setPaused(true);
      return true;
    });
    return () => {
      appState.remove();
      back.remove();
    };
  }, []);

  // Save at each new step and whenever paused, so closing the app loses seconds at most.
  const latest = useRef(state);
  useEffect(() => {
    latest.current = state;
  }, [state]);
  useEffect(() => {
    if (finished || finishing.current) return;
    savedWorkout(userId)
      .set({ ...initial, state: latest.current })
      .catch(() => {});
  }, [state.index, paused, finished, initial, userId]);

  useEffect(() => {
    if (state.index === initial.state.index || Platform.OS === 'web') return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  }, [state.index, initial.state.index]);

  useEffect(() => {
    if (!finished || finishing.current) return;
    finishing.current = true;
    async function finish() {
      if (state.movesDone === 0) {
        await savedWorkout(userId).clear();
        router.replace('/home');
        return;
      }
      const now = new Date();
      const id = randomUUID();
      await saveSession({
        id,
        user_id: userId,
        workout_id: workout.id,
        workout_title: workout.title,
        performed_on: toDay(now),
        completed_at: now.toISOString(),
        active_seconds: Math.round(state.activeSeconds),
        moves: state.movesDone,
        feedback: null,
      });
      await savedWorkout(userId).clear();
      router.replace({ pathname: '/complete', params: { id } });
    }
    finish().catch(() => {
      finishing.current = false;
    });
  }, [finished, state, saveSession, userId, workout]);

  async function endWorkout() {
    finishing.current = true;
    await savedWorkout(userId).clear();
    leave();
  }

  function leave() {
    setPaused(false);
    router.dismissTo('/home');
  }

  // Hold the last step on screen while the finished workout is being saved.
  const step = steps[Math.min(state.index, steps.length - 1)];
  const { name, cue } = EXERCISES[step.exercise];
  const resting = step.kind === 'rest';
  const inRound = steps.filter((s) => s.kind === 'work' && s.round === step.round).length;

  return (
    <>
      <Screen
        footer={
          <View style={styles.controls}>
            <Button title="Pause" onPress={() => setPaused(true)} style={styles.fill} />
            <Button
              title={resting ? 'Skip rest' : 'Skip move'}
              outline
              onPress={() => setState((current) => skip(steps, current))}
              style={styles.fill}
            />
          </View>
        }>
        <View style={styles.top}>
          <IconButton icon="close" label="Pause and exit" onPress={() => setPaused(true)} />
          <Txt center style={styles.fill}>
            {plan.rounds > 1 ? `Round ${step.round + 1} of ${plan.rounds}  ·  ` : ''}
            Move {step.move + 1} of {inRound}
          </Txt>
          <View style={styles.spacer} />
        </View>
        <View style={styles.track}>
          {Array.from({ length: inRound }, (_, i) => (
            <View
              key={i}
              style={[
                styles.segment,
                i < step.move && { backgroundColor: colors.dot },
                i === step.move && { backgroundColor: colors.brand },
              ]}
            />
          ))}
        </View>
        <View style={styles.art}>
          <ExerciseFigure exercise={step.exercise} playing={!paused && !finished} height={230} />
        </View>
        <Txt variant="title" accessibilityRole="header">
          {resting ? `Next: ${name}` : name}
        </Txt>
        <Txt style={styles.cue}>{cue}</Txt>
        <Txt center color={colors.muted} style={styles.phase}>
          {resting ? 'Rest' : 'Go'}
        </Txt>
        <Txt
          center
          color={resting ? colors.muted : colors.brand}
          style={styles.clock}
          accessibilityRole="timer">
          {formatClock(finished ? 0 : state.remaining)}
        </Txt>
      </Screen>

      <Modal
        visible={paused && !finished}
        transparent
        animationType="slide"
        onRequestClose={() => setPaused(false)}>
        <View style={styles.backdrop}>
          <SafeAreaView edges={['bottom']} style={styles.sheet}>
            <View style={styles.grabber} />
            <View style={styles.pauseIcon}>
              <Icon name="pause" size={30} color={colors.brand} />
            </View>
            <Txt variant="title" center>
              Paused
            </Txt>
            <Txt center color={colors.muted} style={styles.saved}>
              Your progress is saved.
            </Txt>
            <Button title="Resume" onPress={() => setPaused(false)} />
            <Button title="Finish Later" outline onPress={leave} />
            <TextLink
              title="End workout"
              color={colors.accent}
              onPress={endWorkout}
              style={styles.end}
            />
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  controls: { flexDirection: 'row', gap: 8 },
  top: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  spacer: { width: 40 },
  track: { flexDirection: 'row', gap: 4, marginHorizontal: 20, marginBottom: 20 },
  segment: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.lilac },
  art: { backgroundColor: colors.lilac, borderRadius: 12, paddingVertical: 8, marginBottom: 20 },
  cue: { marginTop: 4, minHeight: 44 },
  phase: { marginTop: 12 },
  clock: {
    fontFamily: fonts.bold,
    fontSize: 64,
    lineHeight: 76,
    fontVariant: ['tabular-nums'],
  },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.55)' },
  sheet: {
    width: '100%',
    maxWidth: MAX_WIDTH,
    alignSelf: 'center',
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    gap: 12,
  },
  grabber: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
  },
  pauseIcon: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: colors.lilac,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  saved: { marginTop: -8 },
  end: { paddingVertical: 12 },
});
