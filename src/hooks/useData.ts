import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../lib/db';

export function useThemes() {
  const themes = useLiveQuery(() => db.themes.toArray(), []);
  return (themes ?? []).filter((t) => !t.mergedInto);
}

export function useFeelings() {
  const feelings = useLiveQuery(() => db.feelings.toArray(), []);
  return feelings ?? [];
}

export function useThoughtsForWeek(weekKey: string) {
  const thoughts = useLiveQuery(
    () => db.thoughts.where('weekKey').equals(weekKey).reverse().sortBy('createdAt'),
    [weekKey]
  );
  return thoughts ?? [];
}

export function useAllWeekKeys() {
  const weekKeys = useLiveQuery(async () => {
    const all = await db.thoughts.toArray();
    const keys = new Set(all.map((t) => t.weekKey));
    return Array.from(keys).sort((a, b) => (a < b ? 1 : -1));
  }, []);
  return weekKeys ?? [];
}

export function useReflectionForWeek(weekKey: string) {
  const reflection = useLiveQuery(
    () => db.reflections.where('weekKey').equals(weekKey).first(),
    [weekKey]
  );
  return reflection;
}

export function useAllThoughts() {
  const thoughts = useLiveQuery(() => db.thoughts.toArray(), []);
  return thoughts ?? [];
}

export function useAllReflections() {
  const reflections = useLiveQuery(() => db.reflections.orderBy('weekKey').reverse().toArray(), []);
  return reflections ?? [];
}
