/**
 * App — top-level layout and state wiring.
 *
 * Data flow (one direction, top → down):
 *
 *   useToday / useTheme / useLockedDays / useLifts / usePhotos  ← state lives in hooks
 *              │
 *              ▼
 *   App derives: range → weeks, stats                ← pure functions in utils/
 *              │
 *              ▼
 *   Components render props and call callbacks (e.g. toggleDay)
 *
 * Components never touch localStorage directly; they only receive data and
 * report user actions upward. (Export, from settings or the command palette,
 * only reads data.)
 */
import { useEffect, useMemo, useState } from 'react';
import Header from './components/Header/Header.jsx';
import CommandPalette from './components/CommandPalette/CommandPalette.jsx';
import TodayCard from './components/TodayCard/TodayCard.jsx';
import Runner from './components/Runner/Runner.jsx';
import Overview from './components/Overview/Overview.jsx';
import ContributionGraph from './components/ContributionGraph/ContributionGraph.jsx';
import { useLifts } from './hooks/useLifts.js';
import { useLockedDays } from './hooks/useLockedDays.js';
import { usePhotos } from './hooks/usePhotos.js';
import { useTheme } from './hooks/useTheme.js';
import { useToday } from './hooks/useToday.js';
import { RANGE_LAST_YEAR } from './constants.js';
import { buildCalendarWeeks, toDateKey } from './utils/date.js';
import { isPaletteShortcut } from './utils/keyboard.js';
import { getDateRange } from './utils/range.js';
import { computeStats, computeWidgetStats } from './utils/stats.js';
import { downloadBackup } from './utils/storage.js';
import './App.css';

export default function App() {
  const today = useToday();
  const { theme, setTheme, toggleTheme } = useTheme();
  const { lockedDays, toggleDay, importDays } = useLockedDays();
  const lifts = useLifts();
  const photos = usePhotos();
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);

  // Ctrl K / ⌘ K toggles the command palette from anywhere.
  useEffect(() => {
    function handleKeyDown(event) {
      if (!isPaletteShortcut(event)) return;
      event.preventDefault();
      setIsPaletteOpen((open) => !open);
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // ---- Derived data (recomputed only when its inputs change) ----
  // The calendar always shows the last 12 months.
  const range = useMemo(() => getDateRange(RANGE_LAST_YEAR, today), [today]);
  const weeks = useMemo(() => buildCalendarWeeks(range, today), [range, today]);
  const stats = useMemo(() => computeStats(lockedDays, range, today), [lockedDays, range, today]);
  const widgetStats = useMemo(() => computeWidgetStats(lockedDays, today), [lockedDays, today]);

  const todayKey = toDateKey(today);
  const isTodayLocked = lockedDays.has(todayKey);

  const commands = [
    {
      id: 'toggle-today',
      label: isTodayLocked ? "Undo today's lock-in" : 'Lock in today',
      run: () => toggleDay(todayKey),
    },
    {
      id: 'toggle-theme',
      label: theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme',
      run: toggleTheme,
    },
    {
      id: 'toggle-unit',
      label: lifts.liftData.unit === 'kg' ? 'Show weights in lb' : 'Show weights in kg',
      run: () => lifts.setUnit(lifts.liftData.unit === 'kg' ? 'lb' : 'kg'),
    },
    {
      id: 'export',
      label: 'Export backup',
      hint: 'JSON file',
      run: () => downloadBackup(lockedDays, lifts.liftData),
    },
  ];

  return (
    <div className="app">
      <Header
        theme={theme}
        onChangeTheme={setTheme}
        lockedDays={lockedDays}
        onImportDays={importDays}
        lifts={lifts}
        photos={photos}
        onOpenPalette={() => setIsPaletteOpen(true)}
      />

      <main className="app__main">
        <TodayCard isLocked={isTodayLocked} onToggle={() => toggleDay(todayKey)}>
          <Runner />
        </TodayCard>

        <Overview stats={stats} widgetStats={widgetStats} liftData={lifts.liftData} photos={photos.photos} />

        <section className="card" aria-label="Locked-in days, last 12 months">
          <ContributionGraph
            weeks={weeks}
            lockedDays={lockedDays}
            onToggleDay={toggleDay}
            showHint={false}
            showWeekdays={false}
          />
        </section>
      </main>

      <CommandPalette isOpen={isPaletteOpen} onClose={() => setIsPaletteOpen(false)} commands={commands} />
    </div>
  );
}
