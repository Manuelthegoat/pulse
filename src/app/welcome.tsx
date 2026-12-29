import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  ConsistentIllustration,
  PaceIllustration,
  StartIllustration,
} from '@/components/illustrations';
import { Button, Screen, TextLink, Txt } from '@/components/ui';
import { colors } from '@/constants/theme';

const PAGES = [
  {
    title: 'Start where you are',
    body: 'Every fitness journey begins\nwith one small step.',
    Art: StartIllustration,
  },
  {
    title: 'Move at your pace',
    body: 'Workouts that fit your schedule,\nenergy, and lifestyle.',
    Art: PaceIllustration,
  },
  {
    title: 'Stay Consistent',
    body: 'Build consistency, celebrate small wins,\nand get stronger every day.',
    Art: ConsistentIllustration,
  },
];

export default function Welcome() {
  const [page, setPage] = useState(0);
  const last = page === PAGES.length - 1;
  const { title, body, Art } = PAGES[page];

  return (
    <Screen
      footer={
        <>
          <Button
            title={last ? 'Get Your Journey Started' : 'Next'}
            onPress={() => (last ? router.push('/setup') : setPage(page + 1))}
          />
          <TextLink title="I already have an account" onPress={() => router.push('/sign-in')} />
        </>
      }>
      <View style={styles.top}>
        {!last && (
          <TextLink title="Skip" color={colors.text} onPress={() => router.push('/setup')} />
        )}
      </View>
      <View style={styles.art}>
        <Art />
      </View>
      <Txt variant="display" center accessibilityRole="header">
        {title}
      </Txt>
      <Txt center style={styles.body}>
        {body}
      </Txt>
      <View style={styles.dots} accessibilityLabel={`Page ${page + 1} of ${PAGES.length}`}>
        {PAGES.map((item, i) => (
          <View key={item.title} style={[styles.dot, i === page && styles.dotOn]} />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { height: 44, alignItems: 'flex-end', justifyContent: 'center' },
  art: { flex: 1, minHeight: 220, maxHeight: 340, marginVertical: 24 },
  body: { marginTop: 8 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 5, marginTop: 48 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.dot },
  dotOn: { width: 38, backgroundColor: colors.brand },
});
