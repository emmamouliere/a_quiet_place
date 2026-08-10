import Dexie, { type EntityTable } from 'dexie';
import type { Thought, Theme, FeelingTag, Reflection, StreakState } from './types';
import { DEFAULT_FEELINGS, DEFAULT_THEMES } from './types';

class OCDJournalDB extends Dexie {
  thoughts!: EntityTable<Thought, 'id'>;
  themes!: EntityTable<Theme, 'id'>;
  feelings!: EntityTable<FeelingTag, 'id'>;
  reflections!: EntityTable<Reflection, 'id'>;
  meta!: EntityTable<{ key: string; value: unknown }, 'key'>;

  constructor() {
    super('ocd-thought-journal');
    this.version(1).stores({
      thoughts: 'id, weekKey, createdAt',
      themes: 'id, label',
      feelings: 'id, label',
      reflections: 'id, weekKey',
      meta: 'key',
    });
  }
}

export const db = new OCDJournalDB();

function uid(): string {
  return crypto.randomUUID();
}

export async function ensureSeedData(): Promise<void> {
  await db.transaction('rw', db.themes, db.feelings, db.meta, async () => {
    const themeCount = await db.themes.count();
    if (themeCount === 0) {
      await db.themes.bulkAdd(
        DEFAULT_THEMES.map((label) => ({
          id: uid(),
          label,
          isCustom: false,
          createdAt: Date.now(),
        }))
      );
    }
    const feelingCount = await db.feelings.count();
    if (feelingCount === 0) {
      await db.feelings.bulkAdd(
        DEFAULT_FEELINGS.map((label) => ({
          id: uid(),
          label,
          isCustom: false,
        }))
      );
    }
    const streak = await db.meta.get('streak');
    if (!streak) {
      const initial: StreakState = {
        currentStreak: 0,
        longestStreak: 0,
        lastReflectedWeekKey: null,
        totalThoughtsLogged: 0,
        totalReflections: 0,
        unlockedBadgeIds: [],
      };
      await db.meta.put({ key: 'streak', value: initial });
    }
  });
}

export async function getStreakState(): Promise<StreakState> {
  const row = await db.meta.get('streak');
  return row?.value as StreakState;
}

export async function setStreakState(state: StreakState): Promise<void> {
  await db.meta.put({ key: 'streak', value: state });
}

export { uid };
