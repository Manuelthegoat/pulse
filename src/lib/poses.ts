import type { ExerciseId } from './workouts';

type Point = readonly [number, number];

/** Joint positions in a 200 x 150 frame, with the floor at y = 140. "F" is the near side. */
export type Pose = {
  head: Point;
  neck: Point;
  hip: Point;
  elbowF: Point;
  handF: Point;
  elbowB: Point;
  handB: Point;
  kneeF: Point;
  footF: Point;
  kneeB: Point;
  footB: Point;
};

const pose = (base: Pose, changes: Partial<Pose>): Pose => ({ ...base, ...changes });

const stand: Pose = {
  head: [100, 28], neck: [100, 46], hip: [100, 86],
  elbowF: [106, 66], handF: [110, 84], elbowB: [94, 66], handB: [91, 84],
  kneeF: [104, 112], footF: [104, 138], kneeB: [97, 112], footB: [96, 138],
};
const armsUp = pose(stand, {
  elbowF: [109, 29], handF: [108, 9], elbowB: [90, 29], handB: [91, 9],
});
const pushUpHigh: Pose = {
  head: [140, 88], neck: [125, 97], hip: [87, 112],
  elbowF: [126, 117], handF: [127, 137], elbowB: [123, 117], handB: [122, 137],
  kneeF: [62, 124], footF: [38, 135], kneeB: [63, 122], footB: [42, 134],
};
const allFours: Pose = {
  head: [136, 92], neck: [120, 99], hip: [80, 102],
  elbowF: [121, 118], handF: [121, 137], elbowB: [118, 118], handB: [117, 137],
  kneeF: [82, 130], footF: [55, 136], kneeB: [79, 130], footB: [52, 136],
};
const onBack: Pose = {
  head: [42, 128], neck: [60, 131], hip: [99, 132],
  elbowF: [77, 137], handF: [95, 138], elbowB: [77, 136], handB: [95, 137],
  kneeF: [122, 113], footF: [130, 138], kneeB: [119, 112], footB: [126, 138],
};
const plank = pose(pushUpHigh, {
  head: [139, 104], neck: [123, 111], hip: [85, 119],
  elbowF: [124, 136], handF: [143, 137], elbowB: [121, 135], handB: [140, 136],
  kneeF: [61, 127], kneeB: [62, 126],
});

/** Every exercise is a loop between two poses. */
export const EXERCISE_POSES: Record<ExerciseId, readonly [Pose, Pose]> = {
  squat: [
    stand,
    pose(stand, {
      head: [113, 57], neck: [106, 73], hip: [82, 106],
      elbowF: [124, 78], handF: [143, 76], elbowB: [122, 76], handB: [140, 73],
      kneeF: [109, 112], kneeB: [105, 111],
    }),
  ],
  'reverse-lunge': [
    stand,
    pose(stand, {
      head: [101, 45], neck: [100, 62], hip: [98, 102],
      elbowF: [113, 76], handF: [103, 92], elbowB: [88, 77], handB: [94, 92],
      kneeF: [124, 110], footF: [123, 138], kneeB: [90, 129], footB: [63, 135],
    }),
  ],
  'push-up': [
    pushUpHigh,
    pose(pushUpHigh, {
      head: [142, 116], neck: [125, 120], hip: [86, 125],
      elbowF: [108, 119], elbowB: [106, 118], kneeF: [62, 130], kneeB: [63, 129],
    }),
  ],
  plank: [plank, pose(plank, { head: [139, 102], neck: [123, 109], hip: [85, 116] })],
  'glute-bridge': [
    onBack,
    pose(onBack, { hip: [96, 114], kneeF: [123, 109], kneeB: [120, 108] }),
  ],
  'mountain-climber': [
    pose(pushUpHigh, { kneeF: [108, 122], footF: [86, 133] }),
    pose(pushUpHigh, { kneeB: [108, 122], footB: [86, 133] }),
  ],
  'sit-up': [
    pose(onBack, { elbowF: [48, 114], handF: [38, 124], elbowB: [51, 115], handB: [40, 122] }),
    pose(onBack, {
      head: [69, 86], neck: [75, 102],
      elbowF: [88, 90], handF: [72, 82], elbowB: [85, 88], handB: [70, 80],
    }),
  ],
  'bird-dog': [
    allFours,
    pose(allFours, {
      elbowF: [140, 94], handF: [159, 90], kneeB: [52, 101], footB: [25, 98],
    }),
  ],
  'jumping-jack': [
    stand,
    pose(armsUp, {
      elbowF: [117, 34], handF: [111, 14], elbowB: [83, 34], handB: [89, 14],
      kneeF: [111, 111], footF: [122, 137], kneeB: [89, 111], footB: [78, 137],
    }),
  ],
  'high-knees': [
    pose(stand, {
      kneeF: [126, 84], footF: [122, 111],
      elbowB: [108, 65], handB: [122, 53], elbowF: [90, 65], handF: [104, 76],
    }),
    pose(stand, {
      kneeB: [126, 84], footB: [122, 111],
      elbowF: [110, 65], handF: [124, 53], elbowB: [88, 65], handB: [102, 76],
    }),
  ],
  'hip-hinge': [
    stand,
    pose(stand, {
      head: [141, 73], neck: [125, 78], hip: [87, 88],
      elbowF: [126, 97], handF: [125, 115], elbowB: [122, 97], handB: [120, 115],
    }),
  ],
  'hamstring-stretch': [
    {
      head: [82, 76], neck: [80, 93], hip: [76, 132],
      elbowF: [92, 108], handF: [106, 121], elbowB: [90, 107], handB: [104, 119],
      kneeF: [104, 132], footF: [131, 134], kneeB: [104, 129], footB: [131, 131],
    },
    {
      head: [121, 97], neck: [106, 105], hip: [76, 132],
      elbowF: [119, 118], handF: [134, 124], elbowB: [120, 114], handB: [135, 120],
      kneeF: [104, 132], footF: [131, 134], kneeB: [104, 129], footB: [131, 131],
    },
  ],
  'childs-pose': [
    allFours,
    pose(allFours, {
      head: [111, 131], neck: [97, 123], hip: [60, 117],
      elbowF: [116, 133], handF: [135, 137], elbowB: [114, 131], handB: [132, 136],
      kneeF: [84, 134], kneeB: [82, 133],
    }),
  ],
  'overhead-reach': [stand, armsUp],
};

/** The deep side stretch on the first welcome page. */
export const SIDE_STRETCH: Pose = {
  head: [94, 66], neck: [92, 83], hip: [91, 118],
  elbowF: [76, 100], handF: [66, 114], elbowB: [109, 99], handB: [122, 114],
  kneeF: [64, 114], footF: [62, 138], kneeB: [119, 127], footB: [146, 136],
};

export const SKIPPING: Pose = pose(stand, {
  elbowF: [118, 62], handF: [136, 68], elbowB: [81, 62], handB: [64, 72],
  kneeF: [106, 110], footF: [101, 134], kneeB: [90, 108], footB: [74, 122],
});

export const COACHING: Pose = pose(stand, {
  elbowB: [84, 58], handB: [70, 48], elbowF: [115, 64], handF: [102, 82],
});

export function blend(from: Pose, to: Pose, amount: number): Pose {
  const mix = (a: Point, b: Point): Point => [
    a[0] + (b[0] - a[0]) * amount,
    a[1] + (b[1] - a[1]) * amount,
  ];
  return Object.fromEntries(
    (Object.keys(from) as (keyof Pose)[]).map((joint) => [joint, mix(from[joint], to[joint])])
  ) as Pose;
}
