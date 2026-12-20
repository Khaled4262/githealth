/**
 * PopupApp — the toolbar widget: the same top bar as the full app (theme
 * toggle only), today's date and weather beside the hold-to-fill lock-in
 * square, recent weeks, and a button that opens the full tracker.
 *
 * It reuses the web app's hooks and components (TodayCard, ContributionGraph),
 * so any improvement to those shows up here too. Only the layout is popup-specific.
 *
 * Data: the popup and the full tracker page (tracker.html) are both pages of this
 * extension, so they share the same localStorage — one set of locked-in days.
 */
import { useMemo } from 'react';
import LockSquare from '../components/LockSquare/LockSquare.jsx';
import ThemeToggle from '../components/ThemeToggle/ThemeToggle.jsx';
import ContributionGraph from '../components/ContributionGraph/ContributionGraph.jsx';
import TodayInfo from '../components/TodayInfo/TodayInfo.jsx';
import '../components/Header/Header.css';
import { useLockedDays } from '../hooks/useLockedDays.js';
import { usePreferences } from '../hooks/usePreferences.js';
import { useTheme } from '../hooks/useTheme.js';
import { useToday } from '../hooks/useToday.js';
import { addDays, buildCalendarWeeks, startOfWeek, toDateKey } from '../utils/date.js';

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
    window.open(TRACKER_PAGE, '_blank', 'noopener');
  }
}

export default function PopupApp() {
  const today = useToday();
  const { theme, setTheme } = useTheme();
  const { lockedDays, toggleDay } = useLockedDays();
  const { preferences } = usePreferences(); // set in the full tracker's Settings

  const range = useMemo(
    () => ({ start: startOfWeek(addDays(today, -7 * (POPUP_WEEK_COUNT - 1))), end: today }),
    [today],
  );
  const weeks = useMemo(() => buildCalendarWeeks(range, today), [range, today]);
  const todayKey = toDateKey(today);

  return (
    <main className="popup">
      {/* Same top bar as the full app (Header), with only the theme toggle. */}
      <header className="header">
        <h1 className="header__title">GitHealth</h1>
        <div className="header__actions">
          <ThemeToggle theme={theme} onChange={setTheme} />
        </div>
      </header>

      <section className="card" aria-label={`Last ${POPUP_WEEK_COUNT} weeks`}>
        <div className="popup__today">
          <TodayInfo today={today} preferences={preferences} compact />
          <LockSquare isLocked={lockedDays.has(todayKey)} onToggle={() => toggleDay(todayKey)} />
        </div>
        <ContributionGraph weeks={weeks} lockedDays={lockedDays} onToggleDay={toggleDay} showWeekdays />
      </section>

      {/* Two-line button: what it does, and what's inside. Accent fill sweeps in on hover. */}
      <button type="button" className="tracker-button" onClick={openFullTracker}>
        <span className="tracker-button__title">Open full tracker</span>
        <span className="tracker-button__detail">Streaks · PRs · 12-month calendar</span>
      </button>
    </main>
  );
}
