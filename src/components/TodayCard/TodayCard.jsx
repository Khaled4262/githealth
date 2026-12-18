/**
 * TodayCard — the bar under the header. Its only control is the hold-to-fill
 * lock-in square; decorations such as the runner are passed in as children.
 *
 * @param {Object}     props
 * @param {boolean}    props.isLocked  Whether today is already locked in.
 * @param {() => void} props.onToggle
 * @param {React.ReactNode} [props.children]  Extra decoration drawn on the bar (e.g. the runner).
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
