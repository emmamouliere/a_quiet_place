import { useState } from 'react';
import { ScreenHeader, Card } from '../components/ui';
import { CalendarView } from '../components/CalendarView';
import { useAllWeekKeys, useThoughtsForWeek } from '../hooks/useData';
import { getCurrentWeekKey, getWeekLabel, isCurrentWeek } from '../lib/weeks';

type ViewMode = 'list' | 'calendar';

export function WeeklyInboxScreen({
  onOpenWeek,
  onEditThought,
}: {
  onOpenWeek: (weekKey: string) => void;
  onEditThought: (thoughtId: string) => void;
}) {
  const weekKeys = useAllWeekKeys();
  const currentWeek = getCurrentWeekKey();
  const allKeys = weekKeys.includes(currentWeek) ? weekKeys : [currentWeek, ...weekKeys];
  const [view, setView] = useState<ViewMode>('list');

  return (
    <div className="inbox-screen">
      <ScreenHeader
        title="Weeks"
        subtitle="Thoughts grouped by the week they arrived"
        right={
          <div className="view-toggle">
            <button
              className={`view-toggle-btn ${view === 'list' ? 'is-active' : ''}`}
              onClick={() => setView('list')}
            >
              List
            </button>
            <button
              className={`view-toggle-btn ${view === 'calendar' ? 'is-active' : ''}`}
              onClick={() => setView('calendar')}
            >
              Calendar
            </button>
          </div>
        }
      />
      {view === 'list' ? (
        <div className="inbox-list">
          {allKeys.map((weekKey) => (
            <WeekRow key={weekKey} weekKey={weekKey} onOpen={() => onOpenWeek(weekKey)} isCurrent={isCurrentWeek(weekKey)} />
          ))}
        </div>
      ) : (
        <div className="inbox-list">
          <CalendarView onEditThought={onEditThought} />
        </div>
      )}
    </div>
  );
}

function WeekRow({ weekKey, onOpen, isCurrent }: { weekKey: string; onOpen: () => void; isCurrent: boolean }) {
  const thoughts = useThoughtsForWeek(weekKey);
  const avgIntensity = thoughts.length > 0 ? thoughts.reduce((s, t) => s + t.intensity, 0) / thoughts.length : 0;

  return (
    <Card className="week-row" onClick={onOpen}>
      <div className="week-row-top">
        <span className="week-row-label">{getWeekLabel(weekKey)}</span>
        {isCurrent && <span className="week-row-badge">Current</span>}
      </div>
      <div className="week-row-bottom">
        <span className="week-row-count">{thoughts.length} {thoughts.length === 1 ? 'thought' : 'thoughts'}</span>
        {thoughts.length > 0 && (
          <span className="week-row-intensity">
            avg distress <strong>{avgIntensity.toFixed(1)}</strong>
          </span>
        )}
      </div>
    </Card>
  );
}
