import { useMemo, useState } from 'react';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  subMonths,
  format,
  isSameMonth,
  isToday,
} from 'date-fns';
import { useAllThoughts, useThemes, useFeelings } from '../hooks/useData';
import { themeColor } from '../lib/themeColors';
import { ThoughtCard } from './ThoughtCard';
import type { Thought } from '../lib/types';

const WEEK_OPTS = { weekStartsOn: 0 as const };
const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTHS_SHOWN = 6;

function dotOpacity(intensity: number): number {
  return 0.3 + intensity * 0.13;
}

export function CalendarView({ onEditThought }: { onEditThought: (thoughtId: string) => void }) {
  const allThoughts = useAllThoughts();
  const themes = useThemes();
  const feelings = useFeelings();

  const [selectedMonth, setSelectedMonth] = useState(() => startOfMonth(new Date()));
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const months = useMemo(() => {
    const list: Date[] = [];
    for (let i = MONTHS_SHOWN - 1; i >= 0; i--) {
      list.push(subMonths(startOfMonth(new Date()), i));
    }
    return list;
  }, []);

  const thoughtsByDay = useMemo(() => {
    const map = new Map<string, Thought[]>();
    for (const t of allThoughts) {
      const key = format(new Date(t.createdAt), 'yyyy-MM-dd');
      const arr = map.get(key) ?? [];
      arr.push(t);
      map.set(key, arr);
    }
    return map;
  }, [allThoughts]);

  const gridDays = useMemo(() => {
    const monthStart = startOfMonth(selectedMonth);
    const monthEnd = endOfMonth(selectedMonth);
    const gridStart = startOfWeek(monthStart, WEEK_OPTS);
    const gridEnd = endOfWeek(monthEnd, WEEK_OPTS);
    return eachDayOfInterval({ start: gridStart, end: gridEnd });
  }, [selectedMonth]);

  const usedThemeIds = useMemo(() => {
    const ids = new Set<string>();
    for (const t of allThoughts) {
      for (const id of t.themeIds) ids.add(id);
    }
    return themes.filter((th) => ids.has(th.id));
  }, [allThoughts, themes]);

  const selectedDayThoughts = selectedDay ? (thoughtsByDay.get(selectedDay) ?? []) : [];

  return (
    <div className="calendar-view">
      <div className="calendar-month-row">
        {months.map((m) => {
          const isSelected = isSameMonth(m, selectedMonth);
          return (
            <button
              key={m.toISOString()}
              className={`calendar-month-chip ${isSelected ? 'is-selected' : ''}`}
              onClick={() => {
                setSelectedMonth(startOfMonth(m));
                setSelectedDay(null);
              }}
            >
              {format(m, 'MMM')}
            </button>
          );
        })}
      </div>

      <div className="calendar-weekday-row">
        {DAY_LABELS.map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>

      <div className="calendar-grid">
        {gridDays.map((day) => {
          const key = format(day, 'yyyy-MM-dd');
          const dayThoughts = thoughtsByDay.get(key) ?? [];
          const inMonth = isSameMonth(day, selectedMonth);
          const isSelected = selectedDay === key;
          return (
            <button
              key={key}
              className={`calendar-day ${inMonth ? '' : 'is-outside'} ${isToday(day) ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''}`}
              onClick={() => dayThoughts.length > 0 && setSelectedDay(isSelected ? null : key)}
              disabled={dayThoughts.length === 0}
            >
              <span className="calendar-day-number">{format(day, 'd')}</span>
              {dayThoughts.length > 0 && (
                <span className="calendar-day-bubbles">
                  {dayThoughts.slice(0, 5).map((t) => (
                    <span
                      key={t.id}
                      className="calendar-day-bubble"
                      style={{
                        background: themeColor(themes, t.themeIds[0] ?? 'none', dotOpacity(t.intensity)),
                      }}
                    />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {usedThemeIds.length > 0 && (
        <div className="calendar-legend">
          {usedThemeIds.map((t) => (
            <span key={t.id} className="calendar-legend-item">
              <span className="calendar-legend-swatch" style={{ background: themeColor(themes, t.id, 0.85) }} />
              {t.label}
            </span>
          ))}
        </div>
      )}

      {selectedDay && (
        <div className="thought-detail-list calendar-day-detail">
          <p className="calendar-day-detail-label">{format(new Date(selectedDay + 'T00:00:00'), 'EEEE, MMM d')}</p>
          {selectedDayThoughts.map((t) => (
            <ThoughtCard key={t.id} thought={t} themes={themes} feelings={feelings} onEdit={onEditThought} />
          ))}
        </div>
      )}
    </div>
  );
}
