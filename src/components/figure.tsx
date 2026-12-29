import { useEffect, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import { blend, EXERCISE_POSES, type Pose } from '@/lib/poses';
import { EXERCISES, type ExerciseId } from '@/lib/workouts';

type Point = readonly [number, number];
export type Outfit = { skin: string; hair: string; top: string; legs: string; shoes: string };

export const OUTFITS: Record<'purple' | 'yellow' | 'green', Outfit> = {
  purple: { skin: '#7a4f3f', hair: '#22252e', top: '#7c5cb8', legs: '#3f5260', shoes: '#a884dd' },
  yellow: { skin: '#80533a', hair: '#15151a', top: '#f6cf5b', legs: '#363848', shoes: '#4c4f5e' },
  green: { skin: '#6d4539', hair: '#22252e', top: '#86a83c', legs: '#a06fc4', shoes: '#4b5a66' },
};

function shade(hex: string): string {
  const channels = [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.8));
  return `rgb(${channels.join(',')})`;
}

const line = (...points: Point[]) => `M${points.map((p) => p.join(' ')).join('L')}`;

function Limb({ points, color, width }: { points: Point[]; color: string; width: number }) {
  return (
    <Path
      d={line(...points)}
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  );
}

/** A person drawn from joint positions. Render inside an Svg. */
export function Person({ pose, outfit }: { pose: Pose; outfit: Outfit }) {
  const { skin, hair, top, legs, shoes } = outfit;
  const shoe = ([x, y]: Point): Point[] => [[x, y], [x + 6, y]];
  // The bun sits behind the head, opposite the direction the body leans.
  const [hx, hy] = pose.head;
  const [nx, ny] = pose.neck;
  const length = Math.hypot(hx - nx, hy - ny) || 1;
  const up: Point = [(hx - nx) / length, (hy - ny) / length];
  const bun: Point = [hx + up[0] * 7 + up[1] * 8, hy + up[1] * 7 - up[0] * 8];
  const shoulder: Point = [nx - up[0] * 3, ny - up[1] * 3];

  return (
    <G>
      <Limb points={[shoulder, pose.elbowB, pose.handB]} color={shade(skin)} width={7} />
      <Limb points={[pose.hip, pose.kneeB, pose.footB]} color={shade(legs)} width={10} />
      <Limb points={shoe(pose.footB)} color={shade(shoes)} width={7} />
      <Limb points={[pose.neck, pose.head]} color={shade(skin)} width={7} />
      <Limb points={[pose.hip, pose.kneeF, pose.footF]} color={legs} width={11} />
      <Limb points={shoe(pose.footF)} color={shoes} width={7} />
      <Limb points={[shoulder, pose.hip]} color={top} width={17} />
      <Circle cx={bun[0]} cy={bun[1]} r={5.5} fill={hair} />
      <Circle cx={hx + up[0] * 2 + up[1]} cy={hy + up[1] * 2 - up[0]} r={10.5} fill={hair} />
      <Circle cx={hx - up[1] * 2} cy={hy + up[0] * 2 + 1} r={9} fill={skin} />
      <Limb points={[shoulder, pose.elbowF, pose.handF]} color={skin} width={7.5} />
    </G>
  );
}

const LOOP_MS = 2400;
const FRAME_MS = 50;

/** Loops an exercise demonstration. Holds the working position when still or when motion is reduced. */
export function ExerciseFigure({
  exercise,
  playing = true,
  height = 180,
}: {
  exercise: ExerciseId;
  playing?: boolean;
  height?: number;
}) {
  const reduceMotion = useReducedMotion();
  const animate = playing && !reduceMotion;
  const [amount, setAmount] = useState(1);

  useEffect(() => {
    if (!animate) return;
    const start = Date.now();
    const timer = setInterval(() => {
      const phase = ((Date.now() - start) % LOOP_MS) / LOOP_MS;
      setAmount((1 + Math.cos(phase * 2 * Math.PI)) / 2);
    }, FRAME_MS);
    return () => clearInterval(timer);
  }, [animate]);

  const [from, to] = EXERCISE_POSES[exercise];
  return (
    <Svg
      width="100%"
      height={height}
      viewBox="0 0 200 150"
      accessibilityLabel={`${EXERCISES[exercise].name} demonstration`}>
      <Ellipse cx={100} cy={141} rx={84} ry={6} fill="#cdb6ee" />
      <Person pose={blend(from, to, amount)} outfit={OUTFITS.purple} />
    </Svg>
  );
}
