import AsyncStorage from '@react-native-async-storage/async-storage';

import type { PlayerState } from './player';
import type { Experience, Preferences, WorkoutSession } from './types';

async function read<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function slot<T>(key: string) {
  return {
    get: () => read<T>(key),
    set: (value: T) => AsyncStorage.setItem(key, JSON.stringify(value)),
    clear: () => AsyncStorage.removeItem(key),
  };
}

export type SavedWorkout = {
  workoutId: string;
  experience: Experience;
  minutes: number;
  intensity: number;
  state: PlayerState;
};

/** Setup answers given before an account exists; moved to the profile after sign-in. */
export const pendingPreferences = slot<Preferences>('pulse.pending-preferences');
/** An unfinished workout, so "Finish later" survives closing the app. */
export const savedWorkout = (userId: string) => slot<SavedWorkout>(`pulse.workout.${userId}`);
/** Sessions not yet confirmed by the server. */
export const outbox = (userId: string) => slot<WorkoutSession[]>(`pulse.outbox.${userId}`);
