import { ScreenHeader, Card } from '../components/ui';
import { ThoughtCard } from '../components/ThoughtCard';
import { useThoughtsForWeek, useFeelings, useThemes, useReflectionForWeek } from '../hooks/useData';
import { getWeekLabel, isCurrentWeek } from '../lib/weeks';

export function WeekDetailScreen({
  weekKey,
  onBack,
  onStartReflection,
  onEditThought,
}: {
  weekKey: string;
  onBack: () => void;
  onStartReflection: () => void;
  onEditThought: (thoughtId: string) => void;
}) {
  const thoughts = useThoughtsForWeek(weekKey);
  const feelings = useFeelings();
  const themes = useThemes();
  const reflection = useReflectionForWeek(weekKey);
  const isCurrent = isCurrentWeek(weekKey);

  return (
    <div className="week-detail-screen">
      <ScreenHeader
        title={getWeekLabel(weekKey)}
        subtitle={isCurrent ? 'This week, in progress' : `${thoughts.length} thoughts logged`}
        onBack={onBack}
      />

      <div className="week-detail-body">
        <Card className={`reflection-cta ${reflection ? 'is-done' : ''}`} onClick={onStartReflection}>
          <div className="reflection-cta-text">
            <span className="reflection-cta-title">
              {reflection ? 'Reflection saved ✓' : isCurrent ? 'Reflect on this week so far' : 'Reflect on this week'}
            </span>
            <span className="reflection-cta-sub">
              {reflection ? 'Tap to revisit what you wrote' : 'Review patterns and write a few words'}
            </span>
          </div>
          <span className="reflection-cta-arrow">→</span>
        </Card>

        {thoughts.length === 0 ? (
          <Card className="empty-week-card">
            <p>No thoughts logged this week.</p>
          </Card>
        ) : (
          <div className="thought-detail-list">
            {thoughts.map((t) => (
              <ThoughtCard key={t.id} thought={t} themes={themes} feelings={feelings} onEdit={onEditThought} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
