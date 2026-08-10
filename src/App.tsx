import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ensureSeedData } from './lib/db';
import { BottomNav, type TabKey } from './components/BottomNav';
import { HomeScreen } from './screens/HomeScreen';
import { LogThoughtScreen } from './screens/LogThoughtScreen';
import { WeeklyInboxScreen } from './screens/WeeklyInboxScreen';
import { WeekDetailScreen } from './screens/WeekDetailScreen';
import { WeeklyReflectionScreen } from './screens/WeeklyReflectionScreen';
import { HistoryScreen } from './screens/HistoryScreen';
import { BadgeToast } from './components/BadgeToast';
import type { Badge } from './lib/badges';

import './components/ui.css';
import './components/BottomNav.css';
import './components/RippleIntensitySelector.css';
import './components/BadgeToast.css';
import './components/ThoughtCard.css';
import './components/BelievabilitySlider.css';
import './screens/HomeScreen.css';
import './screens/LogThoughtScreen.css';
import './screens/WeeklyInboxScreen.css';
import './components/CalendarView.css';
import './screens/WeekDetailScreen.css';
import './screens/WeeklyReflectionScreen.css';
import './screens/HistoryScreen.css';

type Route =
  | { name: 'tab'; tab: TabKey }
  | { name: 'log'; editId?: string; returnTo?: Route }
  | { name: 'week'; weekKey: string }
  | { name: 'reflection'; weekKey: string };

export default function App() {
  const [ready, setReady] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [route, setRoute] = useState<Route>({ name: 'tab', tab: 'home' });
  const [badgeQueue, setBadgeQueue] = useState<Badge[]>([]);

  useEffect(() => {
    ensureSeedData().then(() => setReady(true));
  }, []);

  function handleBadgeUnlocked(badge: Badge) {
    setBadgeQueue((q) => [...q, badge]);
  }

  function dismissBadge() {
    setBadgeQueue((q) => q.slice(1));
  }

  function goTab(tab: TabKey) {
    setActiveTab(tab);
    setRoute({ name: 'tab', tab });
  }

  if (!ready) {
    return null;
  }

  let screen: React.ReactNode = null;
  let showNav = true;

  if (route.name === 'log') {
    const returnTo = route.returnTo;
    screen = (
      <LogThoughtScreen
        editThoughtId={route.editId}
        onClose={() => (returnTo ? setRoute(returnTo) : goTab(activeTab))}
        onBadgeUnlocked={handleBadgeUnlocked}
      />
    );
    showNav = false;
  } else if (route.name === 'week') {
    screen = (
      <WeekDetailScreen
        weekKey={route.weekKey}
        onBack={() => goTab(activeTab)}
        onStartReflection={() => setRoute({ name: 'reflection', weekKey: route.weekKey })}
        onEditThought={(editId) => setRoute({ name: 'log', editId, returnTo: route })}
      />
    );
    showNav = false;
  } else if (route.name === 'reflection') {
    screen = (
      <WeeklyReflectionScreen
        weekKey={route.weekKey}
        onBack={() => setRoute({ name: 'week', weekKey: route.weekKey })}
        onBadgeUnlocked={handleBadgeUnlocked}
      />
    );
    showNav = false;
  } else if (activeTab === 'home') {
    screen = (
      <HomeScreen
        onLogThought={() => setRoute({ name: 'log' })}
        onOpenWeek={(weekKey) => setRoute({ name: 'week', weekKey })}
      />
    );
  } else if (activeTab === 'inbox') {
    screen = (
      <WeeklyInboxScreen
        onOpenWeek={(weekKey) => setRoute({ name: 'week', weekKey })}
        onEditThought={(editId) => setRoute({ name: 'log', editId, returnTo: { name: 'tab', tab: 'inbox' } })}
      />
    );
  } else if (activeTab === 'history') {
    screen = <HistoryScreen onOpenWeek={(weekKey) => setRoute({ name: 'week', weekKey })} />;
  }

  return (
    <div className="app-shell">
      <AnimatePresence mode="wait">
        <motion.div
          key={route.name + ('weekKey' in route ? route.weekKey : '') + activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {screen}
        </motion.div>
      </AnimatePresence>

      {showNav && <BottomNav active={activeTab} onChange={goTab} />}

      <BadgeToast badge={badgeQueue[0] ?? null} onDismiss={dismissBadge} />
    </div>
  );
}
