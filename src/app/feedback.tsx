import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icons';
import { Button, FormError, Screen, Txt } from '@/components/ui';
import { colors } from '@/constants/theme';
import { useSessions } from '@/context/sessions';
import type { Feedback } from '@/lib/types';

const OPTIONS: { value: Feedback; title: string; note: string }[] = [
  { value: 'too_easy', title: 'Too easy', note: 'I could do more' },
  { value: 'just_right', title: 'Just right', note: 'This felt good' },
  { value: 'too_hard', title: 'Too hard', note: 'I need it lighter' },
];

export default function FeedbackScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { sessions, saveSession } = useSessions();
  const [choice, setChoice] = useState<Feedback | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    const session = sessions.find((item) => item.id === id);
    if (session && choice) {
      try {
        await saveSession({ ...session, feedback: choice });
      } catch {
        return setError("We couldn't save that. Try again.");
      }
    }
    router.dismissTo('/home');
  }

  return (
    <Screen
      footer={
        <>
          <FormError message={error} />
          <View style={styles.actions}>
            <Button
              title="Skip"
              outline
              onPress={() => router.dismissTo('/home')}
              style={styles.fill}
            />
            <Button title="Continue" disabled={!choice} onPress={submit} style={styles.fill} />
          </View>
        </>
      }>
      <Txt variant="title" center accessibilityRole="header" style={styles.title}>
        How did that feel?
      </Txt>
      <Txt center color={colors.muted}>
        Your next workout adapts to this.
      </Txt>
      <View style={styles.list} accessibilityRole="radiogroup">
        {OPTIONS.map(({ value, title, note }) => {
          const on = choice === value;
          return (
            <Pressable
              key={value}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => setChoice(value)}
              style={[styles.option, on && styles.optionOn]}>
              <View style={[styles.radio, on && styles.radioOn]}>
                {on && <Icon name="check" size={14} color={colors.white} strokeWidth={3} />}
              </View>
              <View>
                <Txt variant="label">{title}</Txt>
                <Txt variant="small" color={colors.muted}>
                  {note}
                </Txt>
              </View>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  actions: { flexDirection: 'row', gap: 8 },
  title: { marginTop: 48, marginBottom: 4 },
  list: { gap: 12, marginTop: 24 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 76,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  optionOn: { borderColor: colors.brand, backgroundColor: colors.lilac },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.faint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { backgroundColor: colors.brand, borderColor: colors.brand },
});
