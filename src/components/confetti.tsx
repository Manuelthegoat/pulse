import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

const COLORS = ['#e5484d', '#f5a623', '#30a46c', '#0091ff', '#8f56d7', '#d6409f'];
// A fixed low-discrepancy sequence: looks random, spreads evenly, never clumps.
const PIECES = Array.from({ length: 28 }, (_, i) => ({
  left: (i * 75.488) % 100,
  top: (i * 56.984) % 100,
  color: COLORS[i % COLORS.length],
  delay: (i * 47) % 400,
  spin: ((i * 137) % 360) - 180,
}));

export function Confetti({ height = 160 }: { height?: number }) {
  return (
    <View
      style={[styles.area, { height }]}
      aria-hidden
      importantForAccessibility="no-hide-descendants">
      {PIECES.map((piece, i) => (
        <Piece key={i} {...piece} />
      ))}
    </View>
  );
}

function Piece({ left, top, color, delay, spin }: (typeof PIECES)[number]) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    if (reduceMotion) return;
    progress.set(withDelay(delay, withTiming(1, { duration: 1400, easing: Easing.out(Easing.cubic) })));
  }, [delay, progress, reduceMotion]);

  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, progress.get() * 3),
    transform: [
      { translateY: (progress.get() - 1) * 140 },
      { rotate: `${spin + (1 - progress.get()) * 360}deg` },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.piece,
        { left: `${left}%`, top: `${top}%`, backgroundColor: color },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  area: { position: 'absolute', top: 0, left: 0, right: 0, pointerEvents: 'none' },
  piece: { position: 'absolute', width: 9, height: 5, borderRadius: 1.5 },
});
