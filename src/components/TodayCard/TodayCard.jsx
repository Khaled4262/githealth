/**
 * TodayCard — the bar under the header: whatever is passed in as children
 * (the date and weather, the runner) on the left, and the hold-to-fill lock-in
 * square on the right.
 *
 * @param {Object}     props
 * @param {boolean}    props.isLocked  Whether today is already locked in.
 * @param {() => void} props.onToggle
 * @param {React.ReactNode} [props.children]  Content of the bar before the square.
 */
import LockSquare from '../LockSquare/LockSquare.jsx';
import './TodayCard.css';

export default function TodayCard({ isLocked, onToggle, children }) {
  return (
    <section className={`card today-card${isLocked ? ' today-card--locked' : ''}`} aria-label="Today">
      {children}
      <LockSquare isLocked={isLocked} onToggle={onToggle} />
    </section>
  );
}
