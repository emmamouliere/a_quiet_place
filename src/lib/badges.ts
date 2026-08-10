export interface Badge {
  id: string;
  label: string;
  description: string;
  check: (stats: { totalThoughtsLogged: number; totalReflections: number; currentStreak: number; longestStreak: number }) => boolean;
}

export const BADGES: Badge[] = [
  {
    id: 'first-reflection',
    label: 'First Reflection',
    description: 'You completed your first weekly review.',
    check: (s) => s.totalReflections >= 1,
  },
  {
    id: 'four-weeks',
    label: 'Four Weeks Reviewed',
    description: 'Four consecutive weeks of reflection.',
    check: (s) => s.longestStreak >= 4,
  },
  {
    id: 'hundred-thoughts',
    label: '100 Thoughts Logged',
    description: 'You\u2019ve logged 100 thoughts with care.',
    check: (s) => s.totalThoughtsLogged >= 100,
  },
  {
    id: 'first-thought',
    label: 'First Entry',
    description: 'You logged your first thought.',
    check: (s) => s.totalThoughtsLogged >= 1,
  },
  {
    id: 'ten-weeks',
    label: 'Ten Weeks Reviewed',
    description: 'A steady, gentle habit.',
    check: (s) => s.longestStreak >= 10,
  },
];

export function getNewlyUnlockedBadges(
  stats: { totalThoughtsLogged: number; totalReflections: number; currentStreak: number; longestStreak: number },
  alreadyUnlocked: string[]
): Badge[] {
  return BADGES.filter((b) => !alreadyUnlocked.includes(b.id) && b.check(stats));
}
