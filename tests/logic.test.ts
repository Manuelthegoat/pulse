import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addDays, monthGrid, weekOf } from '../src/lib/dates.ts';
import { advance, formatClock, skip, startState } from '../src/lib/player.ts';
import { computeStreak } from '../src/lib/streak.ts';
import { buildPlan, intensityFrom, suggestWorkout, WORKOUTS } from '../src/lib/workouts.ts';

test('dates cross month, year and leap boundaries', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.deepEqual([weekOf('2026-01-10')[0], weekOf('2026-01-10')[6]], ['2026-01-04', '2026-01-10']);
});

test('month grid is whole weeks and holds each day once', () => {
  for (let month = 0; month < 12; month++) {
    const grid = monthGrid(2026, month);
    assert.equal(grid.length % 7, 0);
    assert.equal(new Set(grid.map((c) => c.day)).size, grid.length);
    assert.equal(grid.filter((c) => c.inMonth).length, new Date(2026, month + 1, 0).getDate());
  }
});

const jan = (...days: number[]) => days.map((d) => `2026-01-${String(d).padStart(2, '0')}`);

test('streak: a single missed day is forgiven', () => {
  const result = computeStreak(jan(4, 5, 6, 7, 9), '2026-01-10');
  assert.equal(result.current, 5);
  assert.deepEqual([...result.graceDays], jan(8));
});

test('streak: two missed days end it and leave no grace day', () => {
  const result = computeStreak(jan(1, 2, 5), '2026-01-05');
  assert.equal(result.current, 1);
  assert.equal(result.graceDays.size, 0);
});

test('streak: a second miss within a week ends it', () => {
  assert.equal(computeStreak(jan(1, 3, 5), '2026-01-05').current, 1);
  assert.equal(computeStreak(jan(1, 3, 4, 5, 6, 7, 8, 10), '2026-01-10').current, 8);
});

test('streak: today is never a miss; empty and lapsed are zero', () => {
  assert.equal(computeStreak(jan(9), '2026-01-10').current, 1);
  assert.equal(computeStreak([], '2026-01-10').current, 0);
  assert.equal(computeStreak(jan(1), '2026-01-10').current, 0);
});

test('plans land close to the requested time', () => {
  for (const workout of WORKOUTS)
    for (const experience of ['beginner', 'intermediate', 'advanced'] as const)
      for (let minutes = 10; minutes <= 60; minutes += 5)
        for (let intensity = -2; intensity <= 2; intensity++) {
          const plan = buildPlan({ workout, experience, minutes, intensity });
          assert.ok(Math.abs(plan.totalSeconds - minutes * 60) <= 35, `${workout.id} ${minutes}`);
          assert.equal(plan.steps.filter((s) => s.kind === 'work').length, plan.moves);
          assert.equal(plan.steps.at(-1)?.kind, 'work');
        }
});

test('feedback changes the next plan and is clamped', () => {
  const feedback = (f: 'too_easy' | 'too_hard', n: number) => Array(n).fill({ feedback: f });
  assert.equal(intensityFrom(feedback('too_easy', 5)), 2);
  assert.equal(intensityFrom(feedback('too_hard', 1)), -1);
  assert.equal(intensityFrom([{ feedback: null }]), 0);
  const plan = (intensity: number) =>
    buildPlan({ workout: WORKOUTS[0], experience: 'beginner', minutes: 20, intensity });
  assert.ok(plan(1).workSeconds > plan(0).workSeconds);
  assert.ok(plan(-1).restSeconds > plan(0).restSeconds);
});

test('every goal has a rotation', () => {
  for (const goal of ['lose_weight', 'keep_fit', 'get_stronger', 'gain_muscle'] as const)
    assert.notEqual(suggestWorkout(goal, 0).id, suggestWorkout(goal, 1).id);
});

test('player: time carries across steps, skips are not counted', () => {
  const { steps } = buildPlan({ workout: WORKOUTS[0], experience: 'beginner', minutes: 10, intensity: 0 });
  let state = advance(steps, startState(steps), 32);
  assert.deepEqual([state.index, state.remaining, state.movesDone], [1, 23, 1]);
  state = skip(steps, skip(steps, state));
  assert.deepEqual([state.index, state.movesDone, state.activeSeconds], [3, 1, 32]);
  state = advance(steps, state, 1e6);
  assert.equal(state.index, steps.length);
  assert.equal(skip(steps, state), state);
});

test('clock formatting', () => {
  assert.equal(formatClock(40), '00:40');
  assert.equal(formatClock(39.2), '00:40');
  assert.equal(formatClock(0), '00:00');
  assert.equal(formatClock(75), '01:15');
});
