import { ScreenHeader, Card } from '../components/ui';
import { useAllThoughts, useAllReflections, useThemes } from '../hooks/useData';
import { getWeekLabel } from '../lib/weeks';
import { format } from 'date-fns';

export function HistoryScreen({ onOpenWeek }: { onOpenWeek: (weekKey: string) => void }) {
  const allThoughts = useAllThoughts();
  const reflections = useAllReflections();
  const themes = useThemes();

  const weekMap = new Map<string, typeof allThoughts>();
  for (const t of allThoughts) {
    const arr = weekMap.get(t.weekKey) ?? [];
    arr.push(t);
    weekMap.set(t.weekKey, arr);
  }
  const sortedWeeks = Array.from(weekMap.keys()).sort();
  const last8Weeks = sortedWeeks.slice(-8);

  const maxCount = Math.max(1, ...last8Weeks.map((w) => weekMap.get(w)!.length));

  const themeTotals = new Map<string, number>();
  for (const t of allThoughts) {
    for (const id of t.themeIds) {
      const label = themes.find((th) => th.id === id)?.label;
      if (label) themeTotals.set(label, (themeTotals.get(label) ?? 0) + 1);
    }
  }
  const topThemes = Array.from(themeTotals.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  const maxThemeCount = Math.max(1, ...topThemes.map((t) => t.count));

  const overallAvgIntensity =
    allThoughts.length > 0 ? allThoughts.reduce((s, t) => s + t.intensity, 0) / allThoughts.length : 0;

  return (
    <div className="history-screen">
      <ScreenHeader title="Patterns" subtitle="What's shown up over time" />

      <div className="history-body">
        <div className="history-overview-row">
          <Card className="overview-mini">
            <span className="overview-number">{allThoughts.length}</span>
            <span className="overview-label">total thoughts</span>
          </Card>
          <Card className="overview-mini">
            <span className="overview-number">{overallAvgIntensity > 0 ? overallAvgIntensity.toFixed(1) : '–'}</span>
            <span className="overview-label">avg distress</span>
          </Card>
          <Card className="overview-mini">
            <span className="overview-number">{reflections.length}</span>
            <span className="overview-label">reflections</span>
          </Card>
        </div>

        <Card className="chart-card">
          <h2 className="log-section-title">Thoughts per week</h2>
          {last8Weeks.length === 0 ? (
            <p className="chart-empty">Once you log a few weeks, a trend will appear here.</p>
          ) : (
            <div className="bar-chart">
              {last8Weeks.map((w) => {
                const count = weekMap.get(w)!.length;
                const height = 8 + (count / maxCount) * 84;
                return (
                  <button key={w} className="bar-col" onClick={() => onOpenWeek(w)} title={getWeekLabel(w)}>
                    <span className="bar-count">{count}</span>
                    <span className="bar-fill" style={{ height }} />
                    <span className="bar-week-label">{format(new Date(w + 'T00:00:00'), 'MMM d')}</span>
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="chart-card">
          <h2 className="log-section-title">Most common themes</h2>
          {topThemes.length === 0 ? (
            <p className="chart-empty">Themes will show up here once a few thoughts are tagged.</p>
          ) : (
            <div className="theme-bars">
              {topThemes.map((t) => (
                <div key={t.label} className="theme-bar-row">
                  <span className="theme-bar-label">{t.label}</span>
                  <div className="theme-bar-track">
                    <div className="theme-bar-fill" style={{ width: `${(t.count / maxThemeCount) * 100}%` }} />
                  </div>
                  <span className="theme-bar-count">{t.count}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="chart-card">
          <h2 className="log-section-title">Reflections</h2>
          {reflections.length === 0 ? (
            <p className="chart-empty">Your written weekly reflections will appear here.</p>
          ) : (
            <div className="reflection-history-list">
              {reflections.map((r) => (
                <button key={r.id} className="reflection-history-item" onClick={() => onOpenWeek(r.weekKey)}>
                  <span className="reflection-history-week">{getWeekLabel(r.weekKey)}</span>
                  <span className="reflection-history-excerpt">{r.text}</span>
                </button>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
