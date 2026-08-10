export type Location = 'Home' | 'Work' | 'Outside' | 'Travelling' | string;

export interface FeelingTag {
  id: string;
  label: string;
  isCustom: boolean;
}

export interface Theme {
  id: string;
  label: string;
  isCustom: boolean;
  createdAt: number;
  mergedInto?: string; // if set, this theme has been merged into another theme id
}

export interface Thought {
  id: string;
  text: string;
  secondaryThoughts?: string[]; // short follow-on thoughts that spiralled from the main one
  intensity: number; // 1-5
  feelingIds: string[];
  themeIds: string[];
  location: Location;
  stress: number; // 1-5
  tiredness: number; // 1-5
  hunger: number; // 1-5
  believability?: number; // 1-5, how true the thought feels (independent of how distressing it is)
  frequency?: string; // how often this kind of thought has been recurring, e.g. "Constant"
  notes?: string;
  createdAt: number; // epoch ms
  weekKey: string; // e.g. "2026-W26"
}

export interface Reflection {
  id: string;
  weekKey: string;
  text: string;
  createdAt: number;
}

export interface StreakState {
  currentStreak: number; // consecutive weeks reflected
  longestStreak: number;
  lastReflectedWeekKey: string | null;
  totalThoughtsLogged: number;
  totalReflections: number;
  unlockedBadgeIds: string[];
}

export const DEFAULT_FEELINGS: string[] = [
  'Guilt',
  'Shame',
  'Anxiety',
  'Fear',
  'Uncertainty',
  'Embarrassment',
  'Anger',
  'Disgust',
];

export const DEFAULT_THEMES: string[] = [
  'Relationship OCD',
  'Career Uncertainty',
  'Health Anxiety',
  'Other',
];

export const DEFAULT_LOCATIONS: string[] = ['Home', 'Work', 'Outside', 'Travelling'];

export const FREQUENCY_OPTIONS: string[] = [
  'Constant',
  'Every few minutes',
  'A few times today',
  'Over hours or days',
];
