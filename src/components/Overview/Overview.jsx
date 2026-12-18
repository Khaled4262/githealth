/**
 * Overview — the row between the top bar and the graph: the square lion panel
 * on the left, then a 2×2 grid of widgets filling the width to the right edge.
 *
 * @param {Object} props
 * @param {{ currentStreak: number, longestStreak: number }} props.stats
 * @param {ReturnType<typeof import('../../utils/stats.js').computeWidgetStats>} props.widgetStats
 * @param {ReturnType<typeof import('../../utils/lifts.js').defaultLiftData>} props.liftData
 * @param {{ id: string, src: string }[]} props.photos  The user's photos, shown after the lion.
 */
import LionCard from '../LionCard/LionCard.jsx';
import LiftCube from '../LiftCube/LiftCube.jsx';
import { ConsistencyWidget, StreakWidget, WeekWidget } from '../Widgets/Widgets.jsx';
import './Overview.css';

export default function Overview({ stats, widgetStats, liftData, photos }) {
  return (
    <section className="overview" aria-label="Your progress">
      <LionCard className="overview__lion" photos={photos} />
      <StreakWidget currentStreak={stats.currentStreak} longestStreak={stats.longestStreak} />
      <WeekWidget days={widgetStats.lastSevenDays} lockedCount={widgetStats.weekLocked} />
      <LiftCube liftData={liftData} />
      <ConsistencyWidget consistency={widgetStats.consistency} totalLocked={widgetStats.totalLocked} />
    </section>
  );
}
