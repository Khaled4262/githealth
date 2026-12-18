/**
 * StatTile — the shell every dashboard widget shares: a plain label in the
 * main color, then the widget's own content. Same size and padding for all.
 *
 * @param {Object} props
 * @param {string} props.label           e.g. "Streak"
 * @param {React.ReactNode} [props.aside] Small element shown at the label's right (e.g. an icon).
 * @param {string} [props.className]
 * @param {React.ReactNode} props.children
 */
import './StatTile.css';

export default function StatTile({ label, aside, className = '', children }) {
  return (
    <section className={`card stat-tile ${className}`.trim()} aria-label={label}>
      <div className="stat-tile__top">
        <h2 className="stat-tile__label">{label}</h2>
        {aside}
      </div>
      <div className="stat-tile__body">{children}</div>
    </section>
  );
}
