import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from './icons';
import { Button, FormError, OptionCard, Screen, TextLink, Txt } from './ui';
import { MinutesWheel } from './wheel';

import { colors } from '@/constants/theme';
import type { Experience, Gender, Goal, Preferences } from '@/lib/types';

const GENDERS: { value: Gender; label: string; icon: IconName }[] = [
  { value: 'male', label: 'Male', icon: 'male' },
  { value: 'female', label: 'Female', icon: 'female' },
];
const GOALS: { value: Goal; label: string; icon: IconName }[] = [
  { value: 'lose_weight', label: 'Lose Weight', icon: 'scale' },
  { value: 'keep_fit', label: 'Keep Fit', icon: 'heart' },
  { value: 'get_stronger', label: 'Get Stronger', icon: 'muscle' },
  { value: 'gain_muscle', label: 'Gain Muscle Mass', icon: 'dumbbell' },
];
const LEVELS: { value: Experience; label: string }[] = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];
const MINUTES = Array.from({ length: 11 }, (_, i) => 10 + i * 5);

const STEPS = [
  { title: 'Tell Us About Yourself', note: 'Let us know you better' },
  { title: 'Choose main goal', note: "Let's personalize your journey" },
  { title: 'Fitness Experience', note: 'Choose your workout experience' },
  { title: 'How much time do\nyou have?', note: null },
];

export function SetupFlow({
  initial,
  onExit,
  onDone,
}: {
  initial?: Partial<Preferences>;
  /** Called when going back from the first step. Omit to hide the button there. */
  onExit?: () => void;
  onDone: (preferences: Preferences) => Promise<void>;
}) {
  const [step, setStep] = useState(0);
  const [gender, setGender] = useState<Gender | null>(initial?.gender ?? null);
  const [goal, setGoal] = useState<Goal | null>(initial?.goal ?? null);
  const [experience, setExperience] = useState<Experience>(initial?.experience ?? 'beginner');
  const [minutes, setMinutes] = useState(initial?.minutes_per_session ?? 25);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const incomplete = (step === 0 && !gender) || (step === 1 && !goal);
  const back = step > 0 ? () => setStep(step - 1) : onExit;

  async function next() {
    if (step < STEPS.length - 1) return setStep(step + 1);
    if (!gender || !goal) return;
    setSaving(true);
    setError(null);
    try {
      await onDone({ gender, goal, experience, minutes_per_session: minutes });
    } catch {
      setError("We couldn't save your answers. Check your connection and try again.");
    }
    setSaving(false);
  }

  return (
    <Screen
      footer={
        <>
          <FormError message={error} />
          <View style={styles.actions}>
            {back && <Button title="Back" outline onPress={back} style={styles.action} />}
            <Button
              title="Continue"
              onPress={next}
              loading={saving}
              disabled={incomplete}
              style={styles.action}
            />
          </View>
        </>
      }>
      <View
        style={styles.track}
        accessibilityRole="progressbar"
        accessibilityLabel={`Step ${step + 1} of ${STEPS.length}`}>
        {STEPS.map(({ title }, i) => (
          <View key={title} style={[styles.segment, i === step && styles.segmentOn]} />
        ))}
      </View>
      <Txt variant="title" center accessibilityRole="header" style={styles.title}>
        {STEPS[step].title}
      </Txt>
      {STEPS[step].note && <Txt center>{STEPS[step].note}</Txt>}

      <View style={styles.body}>
        {step === 0 && (
          <View style={styles.genders} accessibilityRole="radiogroup">
            {GENDERS.map(({ value, label, icon }) => {
              const on = gender === value;
              const tint = on ? colors.white : '#b48be8';
              return (
                <Pressable
                  key={value}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={label}
                  onPress={() => setGender(value)}
                  style={[styles.gender, on && { backgroundColor: colors.brand }]}>
                  <Icon name={icon} size={72} color={tint} strokeWidth={2.2} />
                  <Txt style={{ fontSize: 21, lineHeight: 28 }} color={on ? colors.white : colors.brand}>
                    {label}
                  </Txt>
                </Pressable>
              );
            })}
            <TextLink
              title={gender === 'unspecified' ? '✓ Prefer not to say' : 'Prefer not to say'}
              onPress={() => setGender('unspecified')}
            />
          </View>
        )}
        {step === 1 && (
          <View style={styles.list} accessibilityRole="radiogroup">
            {GOALS.map(({ value, label, icon }) => (
              <OptionCard
                key={value}
                icon={icon}
                title={label}
                selected={goal === value}
                onPress={() => setGoal(value)}
              />
            ))}
          </View>
        )}
        {step === 2 && (
          <View style={styles.list} accessibilityRole="radiogroup">
            {LEVELS.map(({ value, label }) => {
              const on = experience === value;
              return (
                <Pressable
                  key={value}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  onPress={() => setExperience(value)}
                  style={[styles.level, on && styles.levelOn]}>
                  <Txt variant="label" color={on ? colors.white : colors.text}>
                    {label}
                  </Txt>
                </Pressable>
              );
            })}
          </View>
        )}
        {step === 3 && <MinutesWheel options={MINUTES} value={minutes} onChange={setMinutes} />}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: 8 },
  action: { flex: 1 },
  track: { flexDirection: 'row', gap: 4, marginTop: 24, marginHorizontal: 28 },
  segment: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.lilac },
  segmentOn: { backgroundColor: colors.brand },
  title: { marginTop: 32, marginBottom: 4, paddingHorizontal: 24 },
  body: { marginTop: 36 },
  genders: { alignItems: 'center', gap: 18 },
  gender: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: colors.lilac,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  list: { gap: 12 },
  level: {
    minHeight: 60,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelOn: { backgroundColor: colors.brandDark, borderColor: colors.brandDark },
});
