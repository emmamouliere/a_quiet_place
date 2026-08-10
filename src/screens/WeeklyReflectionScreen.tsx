import { useState, useEffect } from 'react';
import { ScreenHeader, Card, PrimaryButton } from '../components/ui';
import { useThoughtsForWeek, useFeelings, useThemes, useReflectionForWeek } from '../hooks/useData';
import { getWeekLabel, getPreviousWeekKey } from '../lib/weeks';
import { db, uid, getStreakState, setStreakState } from '../lib/db';
import { getNewlyUnlockedBadges } from '../lib/badges';
import type { Badge } from '../lib/badges';

const PROMPTS = [
  'Which thoughts appeared repeatedly?',
  'Did any thoughts feel less important after a few days?',
  'Were there common triggers?',
  'Were stress, tiredness, or hunger linked to stronger thoughts?',
];

function countBy<T>(items: T[], keyFn: (item: T) => string[]): { label: string; count: number }[] {
  const map = new Map<string, number>();
  for (const item of items) {
    for (const k of keyFn(item)) {
      map.set(k, (map.get(k) ?? 0) + 1);
    }
  }
  return Array.from(map.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);
}

export function WeeklyReflectionScreen({
  weekKey,
  onBack,
  onBadgeUnlocked,
}: {
  weekKey: string;
  onBack: () => void;
  onBadgeUnlocked: (badge: Badge) => void;
}) {
  const thoughts = useThoughtsForWeek(weekKey);
  const feelings = useFeelings();
  const themes = useThemes();
  const existingReflection = useReflectionForWeek(weekKey);

  const [reflectionText, setReflectionText] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (existingReflection) {
      setReflectionText(existingReflection.text);
      setSaved(true);
    }
  }, [existingReflection]);

  const avgIntensity = thoughts.length > 0 ? thoughts.reduce((s, t) => s + t.intensity, 0) / thoughts.length : 0;

  const feelingCounts = countBy(thoughts, (t) =>
    t.feelingIds.map((id) => feelings.find((f) => f.id === id)?.label).filter(Boolean) as string[]
  ).slice(0, 4);

  const themeCounts = countBy(thoughts, (t) =>
    t.themeIds.map((id) => themes.find((th) => th.id === id)?.label).filter(Boolean) as string[]
  ).slice(0, 4);

  async function handleSaveReflection() {
    if (!reflectionText.trim()) return;

    if (existingReflection) {
      await db.reflections.update(existingReflection.id, { text: reflectionText.trim() });
    } else {
      await db.reflections.add({
        id: uid(),
        weekKey,
        text: reflectionText.trim(),
        createdAt: Date.now(),
      });

      // update streak: did the user also reflect on the previous week?
      const streak = await getStreakState();
      const prevWeek = getPreviousWeekKey(weekKey);
      const reflectedPrevWeek = streak.lastReflectedWeekKey === prevWeek;
      const newStreak = reflectedPrevWeek || streak.lastReflectedWeekKey === null ? streak.currentStreak + 1 : 1;
      const newLongest = Math.max(streak.longestStreak, newStreak);
      const newTotalReflections = streak.totalReflections + 1;

      const updatedStreak = {
        ...streak,
        currentStreak: newStreak,
        longestStreak: newLongest,
        lastReflectedWeekKey: weekKey,
        totalReflections: newTotalReflections,
      };
      await setStreakState(updatedStreak);

      const newBadges = getNewlyUnlockedBadges(updatedStreak, streak.unlockedBadgeIds);
      if (newBadges.length > 0) {
        await setStreakState({ ...updatedStreak, unlockedBadgeIds: [...updatedStreak.unlockedBadgeIds, ...newBadges.map((b) => b.id)] });
        onBadgeUnlocked(newBadges[0]);
      }
    }
    setSaved(true);
  }

  return (
    <div className="reflection-screen">
      <ScreenHeader title="Weekly reflection" subtitle={getWeekLabel(weekKey)} onBack={onBack} />

      <div className="reflection-body">
        <Card className="summary-card">
          <div className="summary-grid">
            <div className="summary-item">
              <span className="summary-number">{thoughts.length}</span>
              <span className="summary-label">thoughts</span>
            </div>
            <div className="summary-item">
              <span className="summary-number">{avgIntensity > 0 ? avgIntensity.toFixed(1) : '–'}</span>
              <span className="summary-label">avg distress</span>
            </div>
          </div>

          {feelingCounts.length > 0 && (
            <div className="summary-sub">
              <span className="summary-sub-label">Most common feelings</span>
              <div className="summary-chip-row">
                {feelingCounts.map((f) => (
                  <span key={f.label} className="summary-chip feeling-chip">{f.label} · {f.count}</span>
                ))}
              </div>
            </div>
          )}

          {themeCounts.length > 0 && (
            <div className="summary-sub">
              <span className="summary-sub-label">Most common themes</span>
              <div className="summary-chip-row">
                {themeCounts.map((t) => (
                  <span key={t.label} className="summary-chip theme-chip">{t.label} · {t.count}</span>
                ))}
              </div>
            </div>
          )}
        </Card>

        {thoughts.length === 0 ? (
          <Card className="empty-week-card">
            <p>Nothing was logged this week, so there's nothing to review — that's worth noticing too.</p>
          </Card>
        ) : (
          <div className="prompts-section">
            <h2 className="log-section-title">Some things to consider</h2>
            <div className="prompts-list">
              {PROMPTS.map((p) => (
                <div key={p} className="prompt-item">
                  <span className="prompt-mark">·</span>
                  <span>{p}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="reflection-write">
          <h2 className="log-section-title">Your reflection</h2>
          <textarea
            className="reflection-textarea"
            placeholder="Write a few honest sentences about how this week felt..."
            value={reflectionText}
            onChange={(e) => {
              setReflectionText(e.target.value);
              setSaved(false);
            }}
            rows={6}
          />
        </div>
      </div>

      <div className="log-footer">
        <PrimaryButton onClick={handleSaveReflection} disabled={!reflectionText.trim() || saved}>
          {saved ? 'Saved ✓' : 'Save reflection'}
        </PrimaryButton>
      </div>
    </div>
  );
}
