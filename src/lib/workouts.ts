import type { Experience, Feedback, Goal, WorkoutSession } from './types.ts';

export const EXERCISES = {
  squat: { name: 'Squat', cue: 'Sit back as if into a chair. Keep your chest tall.' },
  'reverse-lunge': { name: 'Reverse lunge', cue: 'Step back, lower until both knees bend. Keep your chest tall.' },
  'push-up': { name: 'Push-up', cue: 'Lower in one straight line. Drop to your knees if you need to.' },
  plank: { name: 'Plank', cue: 'Elbows under shoulders. Squeeze your glutes and breathe.' },
  'glute-bridge': { name: 'Glute bridge', cue: 'Press through your heels and lift your hips. Pause at the top.' },
  'mountain-climber': { name: 'Mountain climber', cue: 'Hands under shoulders. Drive one knee in at a time.' },
  'sit-up': { name: 'Sit-up', cue: 'Curl up slowly. Let your stomach do the work, not your neck.' },
  'bird-dog': { name: 'Bird dog', cue: 'Reach opposite arm and leg. Keep your back flat.' },
  'jumping-jack': { name: 'Jumping jack', cue: 'Land softly. Step side to side instead for low impact.' },
  'high-knees': { name: 'High knees', cue: 'Lift each knee to hip height. Stay light on your feet.' },
  'hip-hinge': { name: 'Hip hinge', cue: 'Push your hips back with soft knees. Keep your back long.' },
  'hamstring-stretch': { name: 'Hamstring stretch', cue: 'Reach towards your toes. Stop where it feels gentle.' },
  'childs-pose': { name: "Child's pose", cue: 'Sink back to your heels, arms long. Breathe slowly.' },
  'overhead-reach': { name: 'Overhead reach', cue: 'Reach tall through your fingertips, then lower with control.' },
} as const;

export type ExerciseId = keyof typeof EXERCISES;

export type Workout = {
  id: string;
  title: string;
  blurb: string;
  goals: Goal[];
  moves: ExerciseId[];
};

export const WORKOUTS: Workout[] = [
  {
    id: 'full-body-flow',
    title: 'Full Body Flow',
    blurb: 'A bit of everything, head to toe.',
    goals: ['lose_weight', 'keep_fit', 'get_stronger', 'gain_muscle'],
    moves: ['squat', 'push-up', 'reverse-lunge', 'plank', 'hip-hinge', 'jumping-jack'],
  },
  {
    id: 'lower-body-core',
    title: 'Lower Body + Core',
    blurb: 'Strong legs, steady middle.',
    goals: ['get_stronger', 'gain_muscle', 'keep_fit'],
    moves: ['squat', 'glute-bridge', 'reverse-lunge', 'sit-up', 'plank'],
  },
  {
    id: 'cardio-burst',
    title: 'Cardio Burst',
    blurb: 'Get your heart rate up, no equipment.',
    goals: ['lose_weight', 'keep_fit'],
    moves: ['jumping-jack', 'high-knees', 'squat', 'mountain-climber'],
  },
  {
    id: 'upper-body-strength',
    title: 'Upper Body Strength',
    blurb: 'Push, hold and reach.',
    goals: ['get_stronger', 'gain_muscle'],
    moves: ['push-up', 'bird-dog', 'plank', 'overhead-reach', 'mountain-climber'],
  },
  {
    id: 'easy-stretch',
    title: 'Easy Stretch',
    blurb: 'A gentle day still counts.',
    goals: ['lose_weight', 'keep_fit'],
    moves: ['overhead-reach', 'hip-hinge', 'bird-dog', 'hamstring-stretch', 'childs-pose'],
  },
];

export function findWorkout(id: string | undefined): Workout | undefined {
  return WORKOUTS.find((workout) => workout.id === id);
}

/** Rotates through the workouts that suit the goal, moving on after each completed session. */
export function suggestWorkout(goal: Goal, completedCount: number): Workout {
  const options = WORKOUTS.filter((workout) => workout.goals.includes(goal));
  return options[completedCount % options.length];
}

export const MAX_INTENSITY = 2;
const FEEDBACK_WINDOW = 6;
const FEEDBACK_SCORE: Record<Feedback, number> = { too_easy: 1, just_right: 0, too_hard: -1 };

/** Turns recent "How did that feel?" answers into a -2..2 adjustment. Newest session first. */
export function intensityFrom(sessions: Pick<WorkoutSession, 'feedback'>[]): number {
  const score = sessions
    .slice(0, FEEDBACK_WINDOW)
    .reduce((sum, { feedback }) => sum + (feedback ? FEEDBACK_SCORE[feedback] : 0), 0);
  return Math.max(-MAX_INTENSITY, Math.min(MAX_INTENSITY, score));
}

export type Step = {
  kind: 'work' | 'rest';
  /** For a rest step this is the move coming up next. */
  exercise: ExerciseId;
  seconds: number;
  round: number;
  move: number;
};

export type PlanInput = {
  workout: Workout;
  experience: Experience;
  minutes: number;
  intensity: number;
};

export type Plan = {
  steps: Step[];
  rounds: number;
  moves: number;
  workSeconds: number;
  restSeconds: number;
  totalSeconds: number;
};

const BASE: Record<Experience, { work: number; rest: number }> = {
  beginner: { work: 30, rest: 25 },
  intermediate: { work: 40, rest: 20 },
  advanced: { work: 45, rest: 15 },
};

/** Repeats the workout's moves until the chosen time is filled. */
export function buildPlan({ workout, experience, minutes, intensity }: PlanInput): Plan {
  const workSeconds = BASE[experience].work + 5 * intensity;
  const restSeconds = Math.max(10, BASE[experience].rest - 3 * intensity);
  const perRound = workout.moves.length;
  const moves = Math.max(1, Math.round((minutes * 60 + restSeconds) / (workSeconds + restSeconds)));

  const steps: Step[] = [];
  for (let i = 0; i < moves; i++) {
    const position = { round: Math.floor(i / perRound), move: i % perRound };
    const exercise = workout.moves[position.move];
    if (i > 0) steps.push({ kind: 'rest', exercise, seconds: restSeconds, ...position });
    steps.push({ kind: 'work', exercise, seconds: workSeconds, ...position });
  }
  return {
    steps,
    rounds: Math.ceil(moves / perRound),
    moves,
    workSeconds,
    restSeconds,
    totalSeconds: steps.reduce((sum, step) => sum + step.seconds, 0),
  };
}
