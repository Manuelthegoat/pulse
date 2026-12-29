import type { Step } from './workouts.ts';

export type PlayerState = {
  /** Equal to steps.length once the workout is finished. */
  index: number;
  remaining: number;
  activeSeconds: number;
  movesDone: number;
};

export function startState(steps: Step[]): PlayerState {
  return { index: 0, remaining: steps[0].seconds, activeSeconds: 0, movesDone: 0 };
}

function enter(steps: Step[], state: PlayerState, index: number): PlayerState {
  return { ...state, index, remaining: steps[index]?.seconds ?? 0 };
}

/** Moves the clock forward, crossing as many steps as the elapsed time covers. */
export function advance(steps: Step[], state: PlayerState, seconds: number): PlayerState {
  let next = state;
  let left = seconds;
  while (left > 0 && next.index < steps.length) {
    const used = Math.min(left, next.remaining);
    left -= used;
    next = {
      ...next,
      remaining: next.remaining - used,
      activeSeconds: next.activeSeconds + used,
    };
    if (next.remaining <= 0) {
      const finishedMove = steps[next.index].kind === 'work' ? 1 : 0;
      next = enter(steps, { ...next, movesDone: next.movesDone + finishedMove }, next.index + 1);
    }
  }
  return next;
}

/** Skipping doesn't count the move as done. */
export function skip(steps: Step[], state: PlayerState): PlayerState {
  return state.index < steps.length ? enter(steps, state, state.index + 1) : state;
}

export function formatClock(seconds: number): string {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(whole / 60)).padStart(2, '0')}:${String(whole % 60).padStart(2, '0')}`;
}
