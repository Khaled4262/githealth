/**
 * Overview — the row between the top bar and the graph: the square lion panel
 * on the left, then a 2×2 grid of widgets filling the width to the right edge.
 *
 * @param {Object} props
 * @param {ReturnType<typeof import('../../utils/stats.js').getLongestStreak>} props.longestStreak
 * @param {ReturnType<typeof import('../../utils/stats.js').computeWidgetStats>} props.widgetStats
 * @param {ReturnType<typeof import('../../utils/lifts.js').defaultLiftData>} props.liftData
 * @param {{ id: string, src: string }[]} props.photos  The user's photos, shown after the lion.
 * @param {boolean} props.photoAutoplay  Whether the photo widget turns to the next photo by itself.
 */
import LionCard from '../LionCard/LionCard.jsx';
import LiftCube from '../LiftCube/LiftCube.jsx';
import { ConsistencyWidget, StreakWidget, WeekWidget } from '../Widgets/Widgets.jsx';
import './Overview.css';

export default function Overview({ longestStreak, widgetStats, liftData, photos, photoAutoplay }) {
  return (
    <section className="overview" aria-label="Your progress">
      <LionCard className="overview__lion" photos={photos} autoplay={photoAutoplay} />
      <StreakWidget streak={longestStreak} />
      <WeekWidget days={widgetStats.lastSevenDays} lockedCount={widgetStats.weekLocked} />
      <LiftCube liftData={liftData} />
      <ConsistencyWidget consistency={widgetStats.consistency} totalLocked={widgetStats.totalLocked} />
    </section>
  );
}
