import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../lib/db';
import { Card } from '../components/ui';
import { getCurrentWeekKey, getWeekLabel } from '../lib/weeks';
import { useThoughtsForWeek } from '../hooks/useData';

const GREETINGS = ['Welcome back', 'Good to see you', 'Hello again'];

export function HomeScreen({ onLogThought, onOpenWeek }: { onLogThought: () => void; onOpenWeek: (weekKey: string) => void }) {
  const weekKey = getCurrentWeekKey();
  const thisWeekThoughts = useThoughtsForWeek(weekKey);
  const streak = useLiveQuery(() => db.meta.get('streak'), []);
  const streakValue = (streak?.value as { currentStreak: number } | undefined)?.currentStreak ?? 0;

  const greeting = GREETINGS[new Date().getDate() % GREETINGS.length];

  return (
    <div className="home-screen">
      <div className="home-hero">
        <p className="home-eyebrow">{greeting}</p>
        <h1 className="home-title">A quiet place<br />for loud thoughts.</h1>
      </div>

      <button className="log-cta" onClick={onLogThought}>
        <span className="log-cta-ripple" />
        <span className="log-cta-text">
          <span className="log-cta-label">Log a thought</span>
          <span className="log-cta-sub">Takes less than a minute</span>
        </span>
        <span className="log-cta-arrow">→</span>
      </button>

      <div className="home-stats-row">
        <Card className="home-stat-card" onClick={() => onOpenWeek(weekKey)}>
          <span className="home-stat-number">{thisWeekThoughts.length}</span>
          <span className="home-stat-label">logged this week</span>
        </Card>
        <Card className="home-stat-card">
          <span className="home-stat-number">{streakValue}</span>
          <span className="home-stat-label">{streakValue === 1 ? 'week streak' : 'weeks streak'}</span>
        </Card>
      </div>

      <div className="home-week-preview">
        <p className="home-section-label">This week · {getWeekLabel(weekKey)}</p>
        {thisWeekThoughts.length === 0 ? (
          <Card className="home-empty-card">
            <p>Nothing logged yet this week. When a thought arrives, it'll land here — there's no rush.</p>
          </Card>
        ) : (
          <div className="home-thought-list">
            {thisWeekThoughts.slice(0, 3).map((t) => (
              <div key={t.id} className="home-thought-row">
                <span className="home-thought-dot" style={{ opacity: 0.3 + t.intensity * 0.13 }} />
                <span className="home-thought-text">{t.text}</span>
              </div>
            ))}
            {thisWeekThoughts.length > 3 && (
              <button className="home-see-all" onClick={() => onOpenWeek(weekKey)}>
                See all {thisWeekThoughts.length} →
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
