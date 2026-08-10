export type TabKey = 'home' | 'inbox' | 'history';

export function BottomNav({ active, onChange }: { active: TabKey; onChange: (tab: TabKey) => void }) {
  const items: { key: TabKey; label: string; icon: string }[] = [
    { key: 'home', label: 'Home', icon: '◌' },
    { key: 'inbox', label: 'Weeks', icon: '▢' },
    { key: 'history', label: 'Patterns', icon: '∿' },
  ];
  return (
    <nav className="bottom-nav">
      {items.map((item) => (
        <button
          key={item.key}
          className={`bottom-nav-item ${active === item.key ? 'is-active' : ''}`}
          onClick={() => onChange(item.key)}
          aria-current={active === item.key}
        >
          <span className="bottom-nav-icon">{item.icon}</span>
          <span className="bottom-nav-label">{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
