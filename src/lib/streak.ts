import { addDays } from './dates.ts';

const GRACE_EVERY_DAYS = 7;

/**
 * A streak counts workout days. One missed day in any seven is forgiven (a "grace day"),
 * but two missed days in a row end the streak. Today never counts as missed.
 */
export function computeStreak(
  workoutDays: Iterable<string>,
  today: string
): { current: number; graceDays: Set<string> } {
  const worked = new Set([...workoutDays].filter((day) => day <= today));
  const graceDays = new Set<string>();
  if (worked.size === 0) return { current: 0, graceDays };

  let current = 0;
  let sinceGrace = Infinity;
  let pendingGrace: string | null = null;

  for (let day = [...worked].sort()[0]; day <= today; day = addDays(day, 1)) {
    sinceGrace += 1;
    if (worked.has(day)) {
      current += 1;
      pendingGrace = null;
    } else if (day !== today && current > 0) {
      if (pendingGrace === null && sinceGrace >= GRACE_EVERY_DAYS) {
        graceDays.add(day);
        pendingGrace = day;
        sinceGrace = 0;
      } else {
        // The streak ended anyway, so the grace day before this one saved nothing.
        if (pendingGrace) graceDays.delete(pendingGrace);
        pendingGrace = null;
        sinceGrace = Infinity;
        current = 0;
      }
    }
  }
  return { current, graceDays };
}
