/**
 * PopupApp — the toolbar widget: lock in today, see recent weeks, open the full tracker.
 *
 * It reuses the web app's hooks and components (TodayCard, ContributionGraph),
 * so any improvement to those shows up here too. Only the layout is popup-specific.
 *
 * Data: the popup and the full tracker page (tracker.html) are both pages of this
 * extension, so they share the same localStorage — one set of locked-in days.
 */
import { useMemo } from 'react';
import LogoMark from '../components/LogoMark/LogoMark.jsx';
import ThemeToggle from '../components/ThemeToggle/ThemeToggle.jsx';
import TodayCard from '../components/TodayCard/TodayCard.jsx';
import ContributionGraph from '../components/ContributionGraph/ContributionGraph.jsx';
import { ExternalLinkIcon } from '../components/Icons/Icons.jsx';
import { useLockedDays } from '../hooks/useLockedDays.js';
import { useTheme } from '../hooks/useTheme.js';
import { useToday } from '../hooks/useToday.js';
import { addDays, buildCalendarWeeks, startOfWeek, toDateKey } from '../utils/date.js';
import { computeStats } from '../utils/stats.js';
import { pluralize } from '../utils/text.js';

/** How many weeks of history fit comfortably in the popup's width. */
const POPUP_WEEK_COUNT = 13;

/** The full tracker page, bundled in the extension next to popup.html. */
const TRACKER_PAGE = 'tracker.html';

/** Opens the full tracker in a new browser tab, then closes the popup. */
function openFullTracker() {
  const { chrome } = globalThis;
  if (chrome?.tabs) {
    chrome.tabs.create({ url: chrome.runtime.getURL(TRACKER_PAGE) });
    window.close();
  } else {
    // Outside the extension (e.g. previewing with Vite), fall back to a normal link.
    window.open(TRACKER_PAGE, '_blank');
  }
}

export default function PopupApp() {
  const today = useToday();
  const { theme, toggleTheme } = useTheme();
  const { lockedDays, toggleDay } = useLockedDays();

  const range = useMemo(
    () => ({ start: startOfWeek(addDays(today, -7 * (POPUP_WEEK_COUNT - 1))), end: today }),
    [today],
  );
  const weeks = useMemo(() => buildCalendarWeeks(range, today), [range, today]);
  const stats = useMemo(() => computeStats(lockedDays, range, today), [lockedDays, range, today]);
  const todayKey = toDateKey(today);

  return (
    <main className="popup">
      <header className="popup__header">
        <div className="popup__brand">
          <LogoMark size={24} />
          GitHealth
        </div>
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
      </header>

      <TodayCard
        today={today}
        isLocked={lockedDays.has(todayKey)}
        currentStreak={stats.currentStreak}
        onToggle={() => toggleDay(todayKey)}
      />

      <section className="card" aria-labelledby="popup-graph-title">
        <div className="popup__graph-header">
          <h2 id="popup-graph-title" className="card__title">
            Last {POPUP_WEEK_COUNT} weeks
          </h2>
          <p className="card__subtitle">Best: {pluralize(stats.longestStreak, 'day')}</p>
        </div>
        <ContributionGraph weeks={weeks} lockedDays={lockedDays} onToggleDay={toggleDay} showHint={false} />
      </section>

      <button type="button" className="button popup__open-tracker" onClick={openFullTracker}>
        Open full tracker
        <ExternalLinkIcon />
      </button>
    </main>
  );
}
