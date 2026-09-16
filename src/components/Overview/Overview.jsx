/**
 * Overview — the top row: the square lion panel with the two streak squares
 * stacked beside it. The calendar sits underneath, in its own wide card.
 *
 * @param {{ stats: { currentStreak: number, longestStreak: number } }} props
 */
import LionCard from '../LionCard/LionCard.jsx';
import StatTile from '../StatTile/StatTile.jsx';
import './Overview.css';

export default function Overview({ stats }) {
  return (
    <section className="overview" aria-label="Your streaks">
      <LionCard className="overview__lion" />
      <StatTile label="Current streak" value={stats.currentStreak} unit="days" hint="in a row" />
      <StatTile label="Longest streak" value={stats.longestStreak} unit="days" hint="personal best" />
    </section>
  );
}
