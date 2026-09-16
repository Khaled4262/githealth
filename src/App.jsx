/**
 * App — top-level layout and state wiring.
 *
 * Data flow (one direction, top → down):
 *
 *   useToday / useTheme / useLockedDays   ← state lives in hooks
 *              │
 *              ▼
 *   App derives: range → weeks, stats     ← pure functions in utils/
 *              │
 *              ▼
 *   Components render props and call callbacks (e.g. toggleDay)
 *
 * Components never touch localStorage directly; they only receive data and
 * report user actions upward. (The settings panel's Export only reads data.)
 */
import { useMemo, useState } from 'react';
import Header from './components/Header/Header.jsx';
import TodayCard from './components/TodayCard/TodayCard.jsx';
import Overview from './components/Overview/Overview.jsx';
import RangeSelect from './components/RangeSelect/RangeSelect.jsx';
import ContributionGraph from './components/ContributionGraph/ContributionGraph.jsx';
import { useLockedDays } from './hooks/useLockedDays.js';
import { useTheme } from './hooks/useTheme.js';
import { useToday } from './hooks/useToday.js';
import { RANGE_LAST_YEAR } from './constants.js';
import { buildCalendarWeeks, toDateKey } from './utils/date.js';
import { getDateRange, getRangeLabel, getRangeOptions } from './utils/range.js';
import { computeStats } from './utils/stats.js';
import { pluralize } from './utils/text.js';
import './App.css';

export default function App() {
  const today = useToday();
  const { theme, toggleTheme } = useTheme();
  const { lockedDays, toggleDay } = useLockedDays();
  const [selectedRangeId, setSelectedRangeId] = useState(RANGE_LAST_YEAR);

  // ---- Derived data (recomputed only when its inputs change) ----
  const rangeOptions = useMemo(() => getRangeOptions(lockedDays, today), [lockedDays, today]);

  // If the selected year disappears (e.g. after an import), fall back to the last 12 months.
  const rangeId = rangeOptions.some((option) => option.value === selectedRangeId)
    ? selectedRangeId
    : RANGE_LAST_YEAR;

  const range = useMemo(() => getDateRange(rangeId, today), [rangeId, today]);
  const weeks = useMemo(() => buildCalendarWeeks(range, today), [range, today]);
  const stats = useMemo(() => computeStats(lockedDays, range, today), [lockedDays, range, today]);

  const rangeLabel = getRangeLabel(rangeId);
  const todayKey = toDateKey(today);

  return (
    <div className="app">
      <Header theme={theme} onToggleTheme={toggleTheme} lockedDays={lockedDays} />

      <main className="app__main">
        <TodayCard
          today={today}
          isLocked={lockedDays.has(todayKey)}
          currentStreak={stats.currentStreak}
          onToggle={() => toggleDay(todayKey)}
        />

        <Overview stats={stats} />

        <section className="card" aria-labelledby="graph-title">
          <div className="app__graph-header">
            <h2 id="graph-title" className="card__title">
              {pluralize(stats.lockedInRange, 'locked-in day')} {rangeLabel}
            </h2>
            <RangeSelect value={rangeId} options={rangeOptions} onChange={setSelectedRangeId} />
          </div>
          <ContributionGraph weeks={weeks} lockedDays={lockedDays} onToggleDay={toggleDay} />
        </section>
      </main>

      <footer className="app__footer">Your data stays in this browser. Show up for yourself.</footer>
    </div>
  );
}
