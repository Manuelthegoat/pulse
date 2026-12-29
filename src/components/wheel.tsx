import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';

import { Txt } from './ui';

import { colors, fonts } from '@/constants/theme';

const ROW = 52;
const VISIBLE = 5;

export function MinutesWheel({
  options,
  value,
  onChange,
}: {
  options: number[];
  value: number;
  onChange: (value: number) => void;
}) {
  const scroller = useRef<ScrollViewInstance>(null);
  const [start] = useState(() => Math.max(0, options.indexOf(value)) * ROW);
  const placed = useRef(false);
  const selected = options.indexOf(value);

  const step = (amount: number) => {
    const next = Math.max(0, Math.min(options.length - 1, selected + amount));
    scroller.current?.scrollTo({ y: next * ROW, animated: true });
    onChange(options[next]);
  };

  return (
    <View
      style={styles.frame}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Workout length"
      accessibilityValue={{ text: `${value} minutes` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(event) => step(event.nativeEvent.actionName === 'increment' ? 1 : -1)}>
      <View style={styles.highlight} />
      <ScrollView
        ref={scroller}
        onLayout={() => {
          if (placed.current) return;
          placed.current = true;
          scroller.current?.scrollTo({ y: start, animated: false });
        }}
        onScroll={(event) => {
          const index = Math.round(event.nativeEvent.contentOffset.y / ROW);
          const next = options[Math.max(0, Math.min(options.length - 1, index))];
          if (placed.current && next !== value) onChange(next);
        }}
        scrollEventThrottle={16}
        snapToInterval={ROW}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingVertical: ROW * Math.floor(VISIBLE / 2) }}>
        {options.map((minutes, index) => {
          const distance = Math.abs(index - selected);
          return (
            <Pressable
              key={minutes}
              onPress={() => scroller.current?.scrollTo({ y: index * ROW, animated: true })}
              style={styles.row}>
              <Txt
                color={distance === 0 ? colors.brand : distance === 1 ? colors.text : colors.faint}
                style={{
                  fontFamily: distance === 0 ? fonts.medium : fonts.regular,
                  fontSize: distance === 0 ? 28 : distance === 1 ? 22 : 17,
                  lineHeight: 34,
                }}>
                {minutes} minutes
              </Txt>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { height: ROW * VISIBLE },
  highlight: {
    position: 'absolute',
    top: ROW * Math.floor(VISIBLE / 2),
    left: 24,
    right: 24,
    height: ROW,
    borderRadius: 8,
    backgroundColor: colors.surface,
  },
  row: { height: ROW, alignItems: 'center', justifyContent: 'center' },
});
