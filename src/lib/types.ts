export type Gender = 'male' | 'female' | 'unspecified';
export type Goal = 'lose_weight' | 'keep_fit' | 'get_stronger' | 'gain_muscle';
export type Experience = 'beginner' | 'intermediate' | 'advanced';
export type Feedback = 'too_easy' | 'just_right' | 'too_hard';

/** The answers collected by the four setup steps. */
export type Preferences = {
  gender: Gender;
  goal: Goal;
  experience: Experience;
  minutes_per_session: number;
};

export type Profile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  gender: Gender | null;
  /** Null until setup has been completed. */
  goal: Goal | null;
  experience: Experience;
  minutes_per_session: number;
  weekly_target: number;
};

export type WorkoutSession = {
  id: string;
  user_id: string;
  workout_id: string;
  workout_title: string;
  /** The user's local calendar day, YYYY-MM-DD. */
  performed_on: string;
  completed_at: string;
  active_seconds: number;
  moves: number;
  feedback: Feedback | null;
};
